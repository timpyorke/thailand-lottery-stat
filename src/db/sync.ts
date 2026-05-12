// Live-sync newly published draws from the vicha-w/thai-lotto-archive GitHub
// repo. Called once per app session after the initial seed. Detects draws
// whose date has passed (current date >= draw date) but which aren't in the
// local DB yet, fetches them, and bulkPuts into db.draws. useLiveQuery
// subscribers re-render automatically when the new rows land.

import { db } from './index';
import type { Draw } from '../data/types';

const REPO = 'vicha-w/thai-lotto-archive';
const RAW_BASE = `https://raw.githubusercontent.com/${REPO}/master/lottonumbers`;
const LIST_URL = `https://api.github.com/repos/${REPO}/contents/lottonumbers`;

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const FILE_RE = /^(\d{4})-(\d{2})-(\d{2})\.txt$/;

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
  // 1. Find the newest draw key (YYYY-MM-DD) already in the local DB.
  //    The primary key 'date' is a display string ("02 May 2026"), so we
  //    derive a sortable key from y/m/d instead.
  const all = await db.draws.toArray();
  if (all.length === 0) return { added: 0, skipped: 0, upToDateLatestKey: null };

  let latest = all[0];
  for (const d of all) if (cmpDraw(d, latest) > 0) latest = d;
  const latestKey = drawKey(latest);

  // 2. Cap candidates at today's local date — never fetch future-dated files
  //    even if the archive is somehow ahead.
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;

  // 3. List remote files. GitHub Contents API supports CORS; unauthenticated
  //    requests are rate-limited (60/hr/IP) but we only call this once per
  //    session.
  const listRes = await fetch(LIST_URL);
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
      const r = await fetch(`${RAW_BASE}/${name}`);
      if (!r.ok) { skipped++; continue; }
      const draw = parseVichaFile(await r.text(), name);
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

function pad2(n: number): string { return String(n).padStart(2, '0'); }

function drawKey(d: Draw): string {
  return `${d.y}-${pad2(d.m + 1)}-${pad2(d.d)}`;
}

function cmpDraw(a: Draw, b: Draw): number {
  if (a.y !== b.y) return a.y - b.y;
  if (a.m !== b.m) return a.m - b.m;
  return a.d - b.d;
}

function parseVichaFile(text: string, filename: string): Draw | null {
  const m = filename.match(FILE_RE);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);

  const fields: Record<string, string[]> = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('http')) continue;
    const sp = trimmed.indexOf(' ');
    if (sp < 0) continue;
    fields[trimmed.slice(0, sp)] = trimmed.slice(sp + 1).trim().split(/\s+/).filter(Boolean);
  }

  const first = fields.FIRST?.[0] ?? '';
  const back2 = fields.TWO?.[0] ?? '';
  // A file with no FIRST or TWO is malformed (or a placeholder for an
  // upcoming draw). Skip — we'll retry on the next session.
  if (!first || !back2) return null;

  let f3: string[] = [];
  let b3: string[] = [];
  if (fields.THREE_FIRST || fields.THREE_LAST) {
    f3 = fields.THREE_FIRST ?? [];
    b3 = fields.THREE_LAST ?? [];
  } else if (fields.THREE) {
    b3 = fields.THREE;
  }

  return {
    date: `${pad2(day)} ${MONTHS[month - 1]} ${year}`,
    y: year,
    m: month - 1,
    d: day,
    first,
    back2,
    f3,
    b3,
  };
}
