// Fetch maximum available Thai government lottery history and write
// public/draws.json. Two sources:
//   1. vicha-w/thai-lotto-archive  — rich data (FIRST, THREE_FIRST/LAST, TWO)
//      from 2006-12-30 onwards (~462 draws).
//   2. ANTDPU/ThaiGovernmentLotteryResults on Hugging Face — back2-only CSV
//      from Sept 2000 onwards. Used to backfill pre-2007 draws.
//
// Output Draw schema: { date, y, m, d, first, back2, f3[], b3[] }.
// Backfilled rows have first='' and f3/b3 empty.

import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'public', 'draws.json');

const VICHA_REPO = 'vicha-w/thai-lotto-archive';
const VICHA_RAW = `https://raw.githubusercontent.com/${VICHA_REPO}/master/lottonumbers`;
const VICHA_API = `https://api.github.com/repos/${VICHA_REPO}/contents/lottonumbers`;
const HF_CSV = 'https://huggingface.co/datasets/ANTDPU/ThaiGovernmentLotteryResults/resolve/main/lotto.csv';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const THAI_MONTHS = {
  'มกราคม': 0, 'กุมภาพันธ์': 1, 'มีนาคม': 2, 'เมษายน': 3,
  'พฤษภาคม': 4, 'มิถุนายน': 5, 'กรกฎาคม': 6, 'สิงหาคม': 7,
  'กันยายน': 8, 'ตุลาคม': 9, 'พฤศจิกายน': 10, 'ธันวาคม': 11,
};
const CONCURRENCY = 16;

// ── vicha-w archive ─────────────────────────────────────────────────────

async function listVichaFiles() {
  const r = await fetch(VICHA_API);
  if (!r.ok) throw new Error(`GitHub API: ${r.status}`);
  const arr = await r.json();
  return arr
    .map(e => e.name)
    .filter(n => /^\d{4}-\d{2}-\d{2}\.txt$/.test(n))
    .sort();
}

function parseVicha(text, filename) {
  const [y, m, d] = filename.replace('.txt', '').split('-').map(Number);
  const fields = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('http')) continue;
    const sp = trimmed.indexOf(' ');
    if (sp < 0) continue;
    fields[trimmed.slice(0, sp)] = trimmed.slice(sp + 1).trim().split(/\s+/).filter(Boolean);
  }
  const first = fields.FIRST?.[0] ?? '';
  const back2 = fields.TWO?.[0] ?? '';
  let f3 = [], b3 = [];
  if (fields.THREE_FIRST || fields.THREE_LAST) {
    f3 = fields.THREE_FIRST ?? [];
    b3 = fields.THREE_LAST ?? [];
  } else if (fields.THREE) {
    b3 = fields.THREE;
  }
  return {
    date: `${String(d).padStart(2, '0')} ${MONTHS[m - 1]} ${y}`,
    y, m: m - 1, d, first, back2, f3, b3,
  };
}

async function fetchVichaOne(name) {
  const r = await fetch(`${VICHA_RAW}/${name}`);
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  return parseVicha(await r.text(), name);
}

async function runPool(items, fn, concurrency) {
  const results = new Array(items.length);
  let i = 0, done = 0;
  const workers = Array.from({ length: concurrency }, async () => {
    while (true) {
      const idx = i++;
      if (idx >= items.length) return;
      try { results[idx] = await fn(items[idx]); }
      catch (e) { console.error(`failed ${items[idx]}: ${e.message}`); results[idx] = null; }
      done++;
      if (done % 50 === 0) console.error(`  ${done}/${items.length}`);
    }
  });
  await Promise.all(workers);
  return results.filter(Boolean);
}

// ── Hugging Face CSV (back2 only) ───────────────────────────────────────

async function fetchHFCsv() {
  const r = await fetch(HF_CSV, { redirect: 'follow' });
  if (!r.ok) throw new Error(`HF CSV: ${r.status}`);
  const text = await r.text();
  const rows = [];
  const lines = text.split(/\r?\n/);
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const [dStr, monthName, yearStr, numStr] = line.split(',');
    const d = Number(dStr);
    const m = THAI_MONTHS[monthName];
    const beYear = Number(yearStr);
    if (!Number.isFinite(d) || m === undefined || !Number.isFinite(beYear)) continue;
    const y = beYear - 543; // BE → CE
    const back2 = String(numStr ?? '').trim().padStart(2, '0');
    if (!/^\d{2}$/.test(back2)) continue;
    rows.push({
      date: `${String(d).padStart(2, '0')} ${MONTHS[m]} ${y}`,
      y, m, d,
      first: '', back2, f3: [], b3: [],
    });
  }
  return rows;
}

// ── Main ────────────────────────────────────────────────────────────────

function keyOf(draw) { return `${draw.y}-${String(draw.m).padStart(2,'0')}-${String(draw.d).padStart(2,'0')}`; }

(async () => {
  console.error('Listing vicha-w archive...');
  const files = await listVichaFiles();
  console.error(`Found ${files.length} files`);

  console.error('Fetching vicha-w (rich)...');
  const rich = await runPool(files, fetchVichaOne, CONCURRENCY);
  const richByKey = new Map(rich.map(d => [keyOf(d), d]));
  console.error(`  → ${rich.length} rich draws`);

  console.error('Fetching Hugging Face CSV (back2 only)...');
  const hf = await fetchHFCsv();
  console.error(`  → ${hf.length} HF rows`);

  // Use vicha-w wherever available; fill gaps with HF.
  const merged = [...rich];
  let backfilled = 0;
  for (const row of hf) {
    if (!richByKey.has(keyOf(row))) {
      merged.push(row);
      backfilled++;
    }
  }
  console.error(`  → backfilled ${backfilled} pre-2007 draws from HF`);

  // Newest first
  merged.sort((a, b) => {
    if (a.y !== b.y) return b.y - a.y;
    if (a.m !== b.m) return b.m - a.m;
    return b.d - a.d;
  });

  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(merged, null, 2) + '\n', 'utf8');

  const oldest = merged[merged.length - 1];
  const newest = merged[0];
  console.error(`Wrote ${merged.length} draws → ${OUT}`);
  console.error(`Range: ${oldest.date}  →  ${newest.date}`);
})();
