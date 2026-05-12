// Fetch ~20yrs of Thai government lottery results from the vicha-w/thai-lotto-archive
// repository on GitHub and write src/data/draws.json matching the app's Draw schema.

import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'src', 'data', 'draws.json');
const REPO = 'vicha-w/thai-lotto-archive';
const RAW = `https://raw.githubusercontent.com/${REPO}/master/lottonumbers`;
const API = `https://api.github.com/repos/${REPO}/contents/lottonumbers`;

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const CONCURRENCY = 16;

async function listFiles() {
  const r = await fetch(API);
  if (!r.ok) throw new Error(`GitHub API: ${r.status}`);
  const arr = await r.json();
  return arr
    .map(e => e.name)
    .filter(n => /^\d{4}-\d{2}-\d{2}\.txt$/.test(n))
    .sort();
}

function parse(text, filename) {
  // filename = YYYY-MM-DD.txt
  const [y, m, d] = filename.replace('.txt', '').split('-').map(Number);
  const fields = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('http')) continue;
    const sp = trimmed.indexOf(' ');
    if (sp < 0) continue;
    const key = trimmed.slice(0, sp);
    const values = trimmed.slice(sp + 1).trim().split(/\s+/).filter(Boolean);
    fields[key] = values;
  }

  const first = fields.FIRST?.[0] ?? '';
  const back2 = fields.TWO?.[0] ?? '';

  let f3 = [], b3 = [];
  if (fields.THREE_FIRST || fields.THREE_LAST) {
    // Post-2015 format
    f3 = fields.THREE_FIRST ?? [];
    b3 = fields.THREE_LAST ?? [];
  } else if (fields.THREE) {
    // Pre-2015: single 3-digit "ท้าย 3 ตัว" prize with 4 winning numbers,
    // no front/back distinction. Place all 4 in b3 for consistency.
    b3 = fields.THREE;
  }

  return {
    date: `${String(d).padStart(2, '0')} ${MONTHS[m - 1]} ${y}`,
    y,
    m: m - 1, // 0-indexed to match app convention
    d,
    first,
    back2,
    f3,
    b3,
  };
}

async function fetchDraw(name) {
  const r = await fetch(`${RAW}/${name}`);
  if (!r.ok) throw new Error(`${name}: ${r.status}`);
  return parse(await r.text(), name);
}

async function runPool(items, fn, concurrency) {
  const results = new Array(items.length);
  let i = 0;
  let done = 0;
  const workers = Array.from({ length: concurrency }, async () => {
    while (true) {
      const idx = i++;
      if (idx >= items.length) return;
      try {
        results[idx] = await fn(items[idx]);
      } catch (e) {
        console.error(`failed ${items[idx]}: ${e.message}`);
        results[idx] = null;
      }
      done++;
      if (done % 50 === 0) console.error(`  ${done}/${items.length}`);
    }
  });
  await Promise.all(workers);
  return results.filter(Boolean);
}

(async () => {
  console.error('Listing files...');
  const files = await listFiles();
  console.error(`Found ${files.length} draw files`);

  console.error('Fetching...');
  const draws = await runPool(files, fetchDraw, CONCURRENCY);
  // Newest first (matches the existing MOCK_DRAWS convention)
  draws.sort((a, b) => {
    if (a.y !== b.y) return b.y - a.y;
    if (a.m !== b.m) return b.m - a.m;
    return b.d - a.d;
  });

  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(draws, null, 2) + '\n', 'utf8');

  const oldest = draws[draws.length - 1];
  const newest = draws[0];
  console.error(`Wrote ${draws.length} draws → ${OUT}`);
  console.error(`Range: ${oldest.date}  →  ${newest.date}`);
})();
