import type { Draw } from './types';

export const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** Zero-pad a number to two digits. */
export function fmt2(n: number): string {
  return String(n).padStart(2, '0');
}

/** Three-letter month label for a 0-indexed month. */
export function monthLabel(m: number): string {
  return MONTHS[m] ?? '';
}

/** Sortable `YYYY-MM-DD` key for a draw (1-indexed month internally). */
export function drawKey(d: Draw): string {
  return `${d.y}-${fmt2(d.m + 1)}-${fmt2(d.d)}`;
}

/** Chronological compare: older < newer. */
export function cmpDraw(a: Draw, b: Draw): number {
  if (a.y !== b.y) return a.y - b.y;
  if (a.m !== b.m) return a.m - b.m;
  return a.d - b.d;
}

/** Parse a draw's back-2 string to a number, or `null` if missing/malformed. */
export function back2Num(d: Draw): number | null {
  if (!d.back2) return null;
  const n = parseInt(d.back2, 10);
  return Number.isFinite(n) ? n : null;
}
