# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A purely client-side dashboard (Vite + React 18 + TypeScript, no backend) that visualises Thai Government Lottery (GLO) draw history. Five tabs — Overview, Numbers, Patterns, Compare, Archive — all read from a single in-browser IndexedDB store seeded from `public/draws.json` on first load.

## Commands

| Task | Command |
|---|---|
| Dev server | `npm run dev` (port 5173, falls through to 5174 if busy) |
| Production build | `npm run build` (runs `tsc && vite build`) |
| Preview build | `npm run preview` |
| Type-check only | `node node_modules/typescript/bin/tsc --noEmit` |
| Strict unused-code check | `node node_modules/typescript/bin/tsc --noEmit --noUnusedLocals --noUnusedParameters` |
| Re-fetch lottery data | `node scripts/fetch-draws.mjs` |

There are no tests configured. If asked to add tests, ask first which framework.

**Bin permissions note (WSL/Linux):** `node_modules/.bin/*` shims sometimes lose the executable bit after a Windows-side install. Prefer invoking tools through their `node` entrypoints (e.g. `node node_modules/typescript/bin/tsc`, `node node_modules/vite/bin/vite.js`) when `.bin` scripts fail with `Permission denied`. A clean `rm -rf node_modules package-lock.json && npm install` from Linux fixes it permanently and also resolves any rollup native-deps cross-platform issue.

## Architecture

### Data lifecycle (the most important thing to understand)

```
public/draws.json  →  fetch('/draws.json')  →  Dexie bulkAdd  →  IndexedDB (db.draws)
   (618 rows)              (one-time)          (transaction)        ↑
                                                                    │
                          useLiveQuery (dexie-react-hooks)  ────────┘
                                  ↓
                          DrawsProvider (deriveStats)
                                  ↓
                          useDraws() in tabs
```

- `public/draws.json` is **not bundled** — Vite serves it as a static asset, fetched only when the IndexedDB store is empty or seed-versioned older than `CURRENT_SEED`.
- `src/db/seed.ts` defines `CURRENT_SEED`. **Bump this whenever `public/draws.json` changes** so existing browsers wipe and re-seed on next load (`db.draws.clear()` then `bulkAdd`).
- `src/db/index.ts` declares the Dexie schema with indexes `&date, y, m, d, back2, [m+d]`. The `[m+d]` composite is for same-calendar-date queries; `back2` is for per-number lookups. Add new indexes there if introducing a query that scans.
- The schema version is `1`. Migrating the schema (not the data) requires `this.version(2).stores({...}).upgrade(...)` — don't edit version 1.

### Draw schema and the two data shapes

`Draw` (in `src/data/types.ts`): `{ date, y, m, d, first, back2, f3[], b3[] }` — `m` is 0-indexed.

The 618 rows in `public/draws.json` are **not uniform**:

| Era | Source | first / f3 / b3 |
|---|---|---|
| **Sept 2000 – Dec 2006** | Hugging Face CSV (back2 only) | `first=''`, `f3=[]`, `b3=[]` |
| **Dec 2006 – Aug 2015** | vicha-w archive (pre-2015 GLO format) | full `first`; `f3=[]`; `b3` holds all 4 winning 3-digit numbers (no front/back split existed) |
| **Sept 2015 – present** | vicha-w archive (modern GLO format) | full `first`; `f3` (2 nums) + `b3` (2 nums) |

When writing aggregation code that reads `first`/`f3`/`b3`, **always guard against empty/short arrays** — the back2-only rows will silently zero-out otherwise. Aggregations over `back2` are safe across the entire range.

### React data flow

- `src/context/DrawsContext.tsx` exposes two hooks. Use them correctly:
  - **`useDraws()`** — throws if context not ready. Use inside tabs (which only render after the boot gate).
  - **`useDrawsRaw()`** — returns `DerivedStats | null`. Use only at the boot gate (`src/App.tsx` → `Shell`).
- `src/App.tsx`'s `Shell` gates on `useDrawsRaw()` and renders `<BootSplash />` until the seed + initial query finish. Don't call `useDraws()` from `Shell` directly.
- `src/data/stats.ts:deriveStats(draws)` is pure and recomputed via `useMemo` whenever `useLiveQuery` returns a new array. Cheap (~ms on 618 rows). Keep new aggregations pure too.

### Indexed queries vs in-memory scans

Per-number lookups (Numbers tab) use the `back2` index via `drawsWhereBack2(selected)` so changing the selected number doesn't re-scan all rows. For everything else (full aggregations, period filters in Compare), the entire array is already in memory from `useDraws()` — just scan it in JS. With N ≈ 618, indexed queries are only worth introducing for selective lookups, not full aggregations.

The dev-only escape hatch `window.__db` (set in `src/db/index.ts`) lets you poke at the DB from DevTools — useful for verifying writes via `__db.draws.put(...)`.

### `scripts/fetch-draws.mjs`

Merges two sources into `public/draws.json`:

1. **`vicha-w/thai-lotto-archive`** on GitHub — rich data (FIRST + 3-digit + back2), 2006-12-30 onward
2. **`ANTDPU/ThaiGovernmentLotteryResults`** on Hugging Face — back2-only CSV, 2000-09-01 onward

Vicha-w wins on overlapping dates; HF rows backfill the pre-2007 gap. Don't drop the dedupe logic when editing — it's what keeps the rich data winning. After running the script, **bump `CURRENT_SEED`** in `src/db/seed.ts` so existing users get the new data.

## House style

- TypeScript strict; `noUnusedLocals`/`noUnusedParameters` are off in `tsconfig.json` but the repo is kept clean against the strict flags. Run the strict check before declaring a task done.
- No CSS framework — components use inline styles + CSS variables (`var(--gold)`, `var(--ink)`, `var(--bg)`, etc.) defined in `src/index.css`. Don't introduce Tailwind or styled-components.
- Components in `src/components/` are presentational; tabs in `src/tabs/` own their layout and data wiring. Re-export new components through `src/components/index.ts`.
- Don't reintroduce the deleted `mulberry32` seeded-random helper — every chart now reads real `draws` data; using random would silently make a fake visualisation.
