/**
 * Thai Government Lottery draws on the 1st and 16th of every calendar month.
 * Given any anchor date, returns the next scheduled draw date at local midnight.
 *
 * Rules:
 *   day < 16  → 16th of the same month
 *   day >= 16 → 1st of the next month
 */
export function nextDrawDate(from: Date): Date {
  const y = from.getFullYear();
  const m = from.getMonth();
  const d = from.getDate();
  if (d < 16) return new Date(y, m, 16);
  return new Date(y, m + 1, 1);
}

/** Whole days until `target` (rounded down), comparing local midnights. */
export function daysUntil(target: Date, from: Date = new Date()): number {
  const a = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime();
  const b = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  return Math.round((b - a) / 86_400_000);
}
