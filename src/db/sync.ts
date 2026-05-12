// Live-sync newly published draws from the vicha-w archive. Called once per
// app session after the initial seed. Detects draws whose date has passed
// (today >= draw date) but which aren't in the local DB yet, fetches them,
// and bulkPuts into db.draws. useLiveQuery subscribers re-render
// automatically when the new rows land.

import { db } from './index';
import type { Draw } from '@/domain/types';
import { cmpDraw, drawKey, fmt2 } from '@/domain/format';
import { parseVichaText } from '@/domain/parse';
import { VICHA_LIST_URL, VICHA_RAW_BASE } from '@/domain/constants';

const FILE_RE = /^\d{4}-\d{2}-\d{2}\.txt$/;

export interface SyncResult {
  added: number;
  skipped: number;
  upToDateLatestKey: string | null;
}

let inFlight: Promise<SyncResult> | null = null;

export function syncMissingDraws(): Promise<SyncResult> {
  if (!inFlight) inFlight = doSync().finally(() => { inFlight = null; });
  return inFlight;
}

async function doSync(): Promise<SyncResult> {
  // 1. Latest draw key in the local DB. Sortable "YYYY-MM-DD" not display string.
  const all = await db.draws.toArray();
  if (all.length === 0) return { added: 0, skipped: 0, upToDateLatestKey: null };
  let latest = all[0];
  for (const d of all) if (cmpDraw(d, latest) > 0) latest = d;
  const latestKey = drawKey(latest);

  // 2. Cap candidates at today's local date — never fetch future-dated files.
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${fmt2(now.getMonth() + 1)}-${fmt2(now.getDate())}`;

  // 3. List remote files. CORS-friendly. Unauthenticated 60 req/hr/IP — we
  //    call this once per session.
  const listRes = await fetch(VICHA_LIST_URL);
  if (!listRes.ok) throw new Error(`GitHub list ${listRes.status}`);
  const entries = (await listRes.json()) as Array<{ name: string }>;

  const missing = entries
    .map(e => e.name)
    .filter(n => FILE_RE.test(n))
    .filter(n => {
      const key = n.replace('.txt', '');
      return key > latestKey && key <= todayKey;
    })
    .sort();

  if (missing.length === 0) return { added: 0, skipped: 0, upToDateLatestKey: latestKey };

  // 4. Fetch each missing draw. Tolerate per-file failures — the next sync
  //    will pick up anything we missed.
  const fetched: Draw[] = [];
  let skipped = 0;
  for (const name of missing) {
    try {
      const r = await fetch(`${VICHA_RAW_BASE}/${name}`);
      if (!r.ok) { skipped++; continue; }
      const draw = parseVichaText(await r.text(), name);
      if (draw) fetched.push(draw); else skipped++;
    } catch {
      skipped++;
    }
  }

  if (fetched.length > 0) {
    await db.draws.bulkPut(fetched);
  }
  return { added: fetched.length, skipped, upToDateLatestKey: latestKey };
}
