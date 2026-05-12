import type { Draw } from './types';
import { fmt2, monthLabel } from './format';

const FILE_RE = /^(\d{4})-(\d{2})-(\d{2})\.txt$/;

/**
 * Parse one vicha-w/thai-lotto-archive draw file. Returns null for malformed
 * or placeholder files (missing FIRST or TWO).
 */
export function parseVichaText(text: string, filename: string): Draw | null {
  const m = filename.match(FILE_RE);
  if (!m) return null;
  const y = Number(m[1]);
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
  if (!first || !back2) return null;

  let f3: string[] = [];
  let b3: string[] = [];
  if (fields.THREE_FIRST || fields.THREE_LAST) {
    f3 = fields.THREE_FIRST ?? [];
    b3 = fields.THREE_LAST ?? [];
  } else if (fields.THREE) {
    // Pre-Sept-2015: a single "ท้าย 3 ตัว" prize with 4 winning numbers, no
    // front/back distinction. Pack into b3 for consistency.
    b3 = fields.THREE;
  }

  return {
    date: `${fmt2(day)} ${monthLabel(month - 1)} ${y}`,
    y,
    m: month - 1,
    d: day,
    first,
    back2,
    f3,
    b3,
  };
}
