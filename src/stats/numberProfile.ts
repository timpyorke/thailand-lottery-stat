import type { Draw, FreqEntry } from '@/domain/types';
import { back2Num } from '@/domain/format';
import { CO_OCCUR_N } from '@/domain/constants';

export interface NumberProfile {
  totalHits: number;
  hitsPerYear: number[];
  yearLabels: string[];
  lastSeenIdx: number;
  longestGap: number;
  cooccurrence: FreqEntry[];
}

/**
 * Build the per-number profile shown in the Numbers tab. `hitRows` is the
 * Dexie-indexed result for draws where back2 === selected; `draws` is the
 * full newest-first list (needed for neighbour co-occurrence + position
 * mapping). `dateIndex` maps date → position in `draws`.
 */
export function buildNumberProfile(
  selected: number,
  hitRows: Draw[] | undefined,
  draws: Draw[],
  dateIndex: Map<string, number>,
): NumberProfile {
  const hitIdx: number[] = [];
  if (hitRows) {
    for (const row of hitRows) {
      const i = dateIndex.get(row.date);
      if (i !== undefined) hitIdx.push(i);
    }
    hitIdx.sort((a, b) => a - b);
  }

  const totalHits = hitIdx.length;
  const lastSeenIdx = hitIdx.length > 0 ? hitIdx[0] : -1;

  // Largest stretch with no hit. Counts gap from the head (most recent) and
  // tail (oldest) so a never-recent number still surfaces a long gap.
  let longestGap = 0;
  if (hitIdx.length > 0) {
    longestGap = hitIdx[0];
    for (let i = 1; i < hitIdx.length; i++) {
      const gap = hitIdx[i] - hitIdx[i - 1];
      if (gap > longestGap) longestGap = gap;
    }
    const tailGap = draws.length - 1 - hitIdx[hitIdx.length - 1];
    if (tailGap > longestGap) longestGap = tailGap;
  } else {
    longestGap = draws.length;
  }

  const yearSet = new Set<number>();
  for (const d of draws) yearSet.add(d.y);
  const years = [...yearSet].sort((a, b) => a - b);
  const hitsPerYearMap = new Map<number, number>();
  for (const y of years) hitsPerYearMap.set(y, 0);
  for (const idx of hitIdx) {
    const y = draws[idx].y;
    hitsPerYearMap.set(y, (hitsPerYearMap.get(y) ?? 0) + 1);
  }
  const hitsPerYear = years.map(y => hitsPerYearMap.get(y) ?? 0);
  const yearLabels = years.map(String);

  // 2-digit values on the draws immediately before/after each hit.
  const co = new Array(100).fill(0) as number[];
  for (const i of hitIdx) {
    for (const j of [i - 1, i + 1]) {
      if (j < 0 || j >= draws.length) continue;
      const v = back2Num(draws[j]);
      if (v !== null && v !== selected) co[v]++;
    }
  }
  const cooccurrence: FreqEntry[] = co
    .map((c, n) => ({ n, c }))
    .filter(x => x.c > 0)
    .sort((a, b) => b.c - a.c)
    .slice(0, CO_OCCUR_N);

  return { totalHits, hitsPerYear, yearLabels, lastSeenIdx, longestGap, cooccurrence };
}
