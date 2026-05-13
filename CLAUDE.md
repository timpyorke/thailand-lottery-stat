# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A purely client-side dashboard (Vite + React 18 + TypeScript, no backend) that visualises Thai Government Lottery (GLO) draw history. Six tabs — Overview, Forecast, Numbers, Patterns, Compare, Archive — all read from a single in-browser IndexedDB store seeded from `public/draws.json` on first load. The Forecast tab ranks 00–99 by a weighted blend of historical signals and is explicitly a **heuristic ranking**, not a prediction model (the lottery is random).

## Commands

| Task | Command |
|---|---|
| Dev server | `npm run dev` |
| Production build | `npm run build` (runs `tsc && vite build`) |
| Preview build | `npm run preview` |
| Type-check only | `node node_modules/typescript/bin/tsc --noEmit` |
| Re-fetch lottery data | `node scripts/fetch-draws.mjs` |

`tsconfig.json` has `noUnusedLocals` and `noUnusedParameters` enabled — `tsc --noEmit` is the lint. There are no tests; ask the user which framework before adding any.

**Bin permissions note (WSL/Linux):** `node_modules/.bin/*` shims sometimes lose the executable bit after a Windows-side install. Prefer invoking tools via `node` entrypoints (e.g. `node node_modules/typescript/bin/tsc`). A clean `rm -rf node_modules package-lock.json && npm install` from Linux fixes it permanently.

## Layered architecture

```
src/
  app/         entry + shell + boot splash
  domain/      pure foundation: types, format, color, parse, constants
  db/          Dexie schema, seed, sync, queries
  stats/       pure aggregations over Draw[] (no React, no DB)
  lib/         browser-only helpers (CSV export, etc.)
  context/     React provider + RequireDraws gate
  ui/          presentational components (Card, Btn, DotMatrix, YearFilter, …)
  features/    one folder per tab; owns its sub-components + hooks
```

Dependency direction is strictly downward: `app → features → (ui, stats, context, db) → domain`. Domain depends on nothing; ui depends only on domain. Don't import the other way.

**Where things live (cheat-sheet):**

| Need | Module |
|---|---|
| `Draw`, `FreqEntry`, `DerivedStats`, `ColorKind`, `TabId` | `@/domain/types` |
| `fmt2`, `MONTHS`, `monthLabel`, `drawKey`, `cmpDraw`, `back2Num` | `@/domain/format` |
| `rampColor` | `@/domain/color` |
| `parseVichaText` (vicha-w draw file → `Draw`) | `@/domain/parse` |
| `TOP_N`, `TOP_N_WIDE`, `CO_OCCUR_N`, `SEED_VERSION`, `YEAR_PERIODS`, `YearPeriod`, vicha URLs | `@/domain/constants` |
| `deriveStats`, `back2Freq`, `topN`, `botN`, `back2FreqLast`, `buildNumberProfile`, `filterByYearPeriod`, `chiSquareGoodnessOfFit`, `buildForecast`, `PRESET_WEIGHTS`, `nextDrawDate`, `daysUntil` | `@/stats/*` |
| `drawsToCsv`, `downloadText` | `@/lib/exportCsv` |
| `db`, `LotteryDB`, `getAllDraws`, `drawsWhereBack2`, `putDraw` | `@/db/*` |
| `useDraws`, `DrawsProvider`, `RequireDraws` | `@/context/*` |
| `usePinnedNumbers` (★ favourites) | `@/features/numbers/usePinnedNumbers` |
| `loadSnapshots`, `saveSnapshot`, `deleteSnapshot` | `@/features/compare/snapshots` |

## Path aliases

`@/` resolves to `src/`. Configured in both `vite.config.ts` and `tsconfig.json:compilerOptions.paths`. **Don't use `../` imports** — the codebase has zero of them and `grep -rn "from '\.\./" src` should stay at zero.

## Data lifecycle

```
public/draws.json  →  fetch('/draws.json')  →  Dexie bulkAdd  →  IndexedDB (db.draws)
   (618 rows)              (one-time)          (transaction)        ↑
                                                                    │
                          useLiveQuery (dexie-react-hooks)  ────────┘
                                  ↓
                          DrawsProvider (deriveStats)
                                  ↓
                          useDraws() in features (after RequireDraws gate)
```

- `public/draws.json` is **not bundled** — Vite serves it as a static asset, fetched only when the IndexedDB store is empty or seed-versioned older than `SEED_VERSION`.
- `@/domain/constants` declares `SEED_VERSION`. **Bump this whenever `public/draws.json` changes** so existing browsers wipe and re-seed.
- `@/db/index` declares the Dexie schema with indexes `&date, y, m, d, back2, [m+d]`. `[m+d]` is for same-calendar-date queries; `back2` is for per-number lookups. Add new indexes there if introducing a query that scans.
- Schema is at version `1`. Don't edit version 1 — bump to `2` with an `upgrade()` callback to migrate.
- A background `syncMissingDraws()` (from `@/db/sync`) runs once per session after seeding — fetches any draws published between latest-in-DB and today from the vicha-w GitHub archive. `useLiveQuery` rerenders consumers automatically.

## Draw schema and the two data shapes

`Draw` (in `@/domain/types`): `{ date, y, m, d, first, back2, f3[], b3[] }` — `m` is **0-indexed**.

The 618 rows in `public/draws.json` are **not uniform**:

| Era | Source | first / f3 / b3 |
|---|---|---|
| **Sept 2000 – Dec 2006** | Hugging Face CSV (back2 only) | `first=''`, `f3=[]`, `b3=[]` |
| **Dec 2006 – Aug 2015** | vicha-w archive (pre-2015 GLO format) | full `first`; `f3=[]`; `b3` holds all 4 winning 3-digit numbers |
| **Sept 2015 – present** | vicha-w archive (modern GLO format) | full `first`; `f3` (2 nums) + `b3` (2 nums) |

When writing aggregation code that reads `first`/`f3`/`b3`, **guard against empty/short arrays** — the back2-only rows will silently zero-out otherwise. Aggregations over `back2` are safe across the entire range — use `back2Num(d)` from `@/domain/format` (returns `number | null`).

## React data flow

- `DrawsProvider` (`@/context/DrawsContext`) loads the DB asynchronously and computes `DerivedStats`. While loading, context value is `null`.
- `<RequireDraws fallback={<BootSplash/>}>{children}</RequireDraws>` renders the fallback until ready.
- Inside the gate, components call `useDraws()` directly — no null guard needed. The hook throws if used outside the gate.
- `useDrawsContext()` exists for the gate itself; features should not import it.

## Indexed queries vs in-memory scans

Per-number lookups (Numbers tab) use the `back2` index via `drawsWhereBack2(selected)` so changing the selected number doesn't re-scan all rows. For full aggregations (Patterns, Overview, Compare period filters), the entire array is already in memory from `useDraws()` — scan it in JS. With N ≈ 618, indexed queries are only worth introducing for selective lookups, not full aggregations.

The dev-only escape hatch `window.__db` and `window.__sync` (set in `@/db/index`) let you poke at the DB from DevTools — useful for verifying writes via `__db.draws.put(...)` and forcing a sync run.

## Client-side persistence beyond IndexedDB

User preferences live in `localStorage`:

| Key | Owner | Shape |
|---|---|---|
| `lottery.pinned` | `@/features/numbers/usePinnedNumbers` | `number[]` (0–99, ★ on Numbers picker) |
| `lottery.compare.snapshots` | `@/features/compare/snapshots` | `Snapshot[]` (period-pair presets, capped at 20) |

These survive across sessions but never leave the browser. Wipe via DevTools → Application → Local Storage when you need a clean slate.

## `scripts/fetch-draws.mjs`

Merges two sources into `public/draws.json`:

1. **vicha-w/thai-lotto-archive** on GitHub — rich data (FIRST + 3-digit + back2), 2006-12-30 onward.
2. **ANTDPU/ThaiGovernmentLotteryResults** on Hugging Face — back2-only CSV, 2000-09-01 onward.

Vicha-w wins on overlapping dates; HF rows backfill the pre-2007 gap. The Node script keeps its own copy of the parse logic (TS modules don't import cleanly into `.mjs`). The TypeScript twin is `@/domain/parse.ts`. After running the script, **bump `SEED_VERSION` in `@/domain/constants`** so existing users get the new data.

## House style

- TypeScript strict; `noUnusedLocals`/`noUnusedParameters` enabled.
- No CSS framework — components use inline styles + CSS variables (`var(--gold)`, `var(--ink)`, etc.) defined in `src/index.css`. Don't introduce Tailwind or styled-components.
- `@/ui` components are purely presentational; features in `@/features/<tab>/` own their data wiring. Re-export new ui components through `src/ui/index.ts`.
- Don't reintroduce `mulberry32` (or any seeded-random helper) — every chart reads real `draws` data; using random would silently make a fake visualisation.
- When you need a pure helper used in more than one place, put it in `@/domain/` and import. Don't duplicate.
