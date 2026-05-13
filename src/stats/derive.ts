import type { Draw, DerivedStats, FreqEntry } from '@/domain/types';
import { back2Num } from '@/domain/format';
import { TOP_N, TOP_N_WIDE } from '@/domain/constants';

/** Count back-2 hits per 00–99 across the given draws. */
export function back2Freq(draws: Draw[]): number[] {
  const f = new Array(100).fill(0) as number[];
  for (const d of draws) {
    const n = back2Num(d);
    if (n !== null) f[n]++;
  }
  return f;
}

function rank(freq: number[]): FreqEntry[] {
  return freq.map((c, n) => ({ n, c }));
}

export function topN(freq: number[], n: number): FreqEntry[] {
  return [...rank(freq)].sort((a, b) => b.c - a.c).slice(0, n);
}

export function botN(freq: number[], n: number): FreqEntry[] {
  return [...rank(freq)].sort((a, b) => a.c - b.c).slice(0, n);
}

/** Per-number back-2 frequency on draws sharing today's (month, day). */
function sameCalendarDateFreq(draws: Draw[], today: Draw | undefined): { freq: number[]; total: number } {
  const freq = new Array(100).fill(0) as number[];
  let total = 0;
  if (!today) return { freq, total };
  for (const d of draws) {
    if (d.m !== today.m || d.d !== today.d) continue;
    const n = back2Num(d);
    if (n !== null) {
      freq[n]++;
      total++;
    }
  }
  return { freq, total };
}

export function deriveStats(draws: Draw[]): DerivedStats {
  const totalDraws = draws.length;
  const today = draws[0];
  const todayDate = today?.date ?? '';

  const allTimeFreq = back2Freq(draws);
  const allTimeMax = Math.max(...allTimeFreq);
  const allTimeTop = topN(allTimeFreq, TOP_N);
  const allTimeBot = botN(allTimeFreq, TOP_N);

  const { freq: todayFreq, total: todayTotal } = sameCalendarDateFreq(draws, today);
  const todayMax = Math.max(...todayFreq, 1);
  const todayTop = topN(todayFreq, TOP_N);

  // back2Freq is the same signal as allTimeFreq; share the array but compute
  // a separate wider top ranking that some tabs ask for.
  const back2Top = topN(allTimeFreq, TOP_N_WIDE);

  return {
    draws, totalDraws, todayDate,
    allTimeFreq, allTimeMax, allTimeTop, allTimeBot,
    todayFreq, todayMax, todayTop, todayTotal,
    back2Freq: allTimeFreq, back2Max: allTimeMax, back2Top,
  };
}
