import type { Draw, FreqEntry, DerivedStats, ColorKind } from './types';
import drawsRaw from './draws.json';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function fmt2(n: number): string {
  return String(n).padStart(2, '0');
}

export function rampColor(t: number, kind: ColorKind): string {
  if (t <= 0.001) return '#1d2230';
  if (kind === 'warm') {
    const L = 0.32 + t * 0.55;
    const C = 0.05 + t * 0.14;
    const H = 70 - t * 15;
    return `oklch(${L} ${C} ${H})`;
  } else if (kind === 'diff-pos') {
    const L = 0.32 + t * 0.55;
    return `oklch(${L} ${0.04 + t * 0.13} 150)`;
  } else if (kind === 'diff-neg') {
    const L = 0.32 + t * 0.55;
    return `oklch(${L} ${0.04 + t * 0.13} 25)`;
  } else {
    const L = 0.32 + t * 0.55;
    const C = 0.04 + t * 0.12;
    const H = 250 - t * 30;
    return `oklch(${L} ${C} ${H})`;
  }
}

export const DRAWS: Draw[] = drawsRaw as Draw[];

// Real back-2 frequency over the most-recent `count` draws.
// DRAWS is sorted newest-first, so we slice from the head.
export function back2FreqLast(count: number): number[] {
  const f = new Array(100).fill(0) as number[];
  const slice = DRAWS.slice(0, Math.min(count, DRAWS.length));
  for (const d of slice) {
    const n = parseInt(d.back2, 10);
    if (Number.isFinite(n)) f[n]++;
  }
  return f;
}

export function deriveStats(draws: Draw[]): DerivedStats {
  const totalDraws = draws.length;
  const today = draws[0];
  const todayDate = today?.date ?? '';

  // All-time back-2 frequency
  const allTimeFreq = new Array(100).fill(0) as number[];
  for (const d of draws) {
    const n = parseInt(d.back2, 10);
    if (Number.isFinite(n)) allTimeFreq[n]++;
  }
  const allTimeMax = Math.max(...allTimeFreq);
  const allTimeRanked: FreqEntry[] = allTimeFreq.map((c, n) => ({ n, c }));
  const allTimeTop = [...allTimeRanked].sort((a, b) => b.c - a.c).slice(0, 5);
  const allTimeBot = [...allTimeRanked].sort((a, b) => a.c - b.c).slice(0, 5);

  // Today: back-2 frequency on draws matching today's (month, day) across history.
  const todayFreq = new Array(100).fill(0) as number[];
  let todayTotal = 0;
  if (today) {
    for (const d of draws) {
      if (d.m === today.m && d.d === today.d) {
        const n = parseInt(d.back2, 10);
        if (Number.isFinite(n)) {
          todayFreq[n]++;
          todayTotal++;
        }
      }
    }
  }
  const todayMax = Math.max(...todayFreq, 1);
  const todayTop = todayFreq.map((c, n) => ({ n, c })).sort((a, b) => b.c - a.c).slice(0, 5);

  // back2Freq is the same signal as allTimeFreq; share the array but compute a
  // separate top-10 ranking that some tabs ask for.
  const back2Freq = allTimeFreq;
  const back2Max = allTimeMax;
  const back2Top = [...allTimeRanked].sort((a, b) => b.c - a.c).slice(0, 10);

  return {
    draws, totalDraws, todayDate,
    allTimeFreq, allTimeMax, allTimeTop, allTimeBot,
    todayFreq, todayMax, todayTop, todayTotal,
    back2Freq, back2Max, back2Top,
  };
}
