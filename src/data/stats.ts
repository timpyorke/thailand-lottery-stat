import type { Draw, FreqEntry, DerivedStats, ColorKind } from './types';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = t;
    r = Math.imul(r ^ (r >>> 15), r | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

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

export function buildFreq(seed: number, total: number): number[] {
  const r = mulberry32(seed);
  const f = new Array(100).fill(0) as number[];
  for (let i = 0; i < total; i++) f[Math.floor(r() * 100)]++;
  return f;
}

function generateMockDraws(): Draw[] {
  const rand = mulberry32(11111);
  const arr: Draw[] = [];
  let y = 2026, m = 4, d = 16;
  for (let i = 0; i < 1147; i++) {
    arr.push({
      date: `${String(d).padStart(2, '0')} ${MONTHS[m]} ${y}`,
      y, m, d,
      first: String(Math.floor(rand() * 1_000_000)).padStart(6, '0'),
      back2: String(Math.floor(rand() * 100)).padStart(2, '0'),
      f3: [
        String(Math.floor(rand() * 1000)).padStart(3, '0'),
        String(Math.floor(rand() * 1000)).padStart(3, '0'),
      ],
      b3: [
        String(Math.floor(rand() * 1000)).padStart(3, '0'),
        String(Math.floor(rand() * 1000)).padStart(3, '0'),
      ],
    });
    d -= 15;
    if (d < 1) { m -= 1; d += 30; if (m < 0) { m = 11; y -= 1; } }
  }
  arr[0].first = '748321';
  arr[0].back2 = '21';
  arr[0].f3 = ['428', '916'];
  arr[0].b3 = ['057', '283'];
  return arr;
}

export const MOCK_DRAWS: Draw[] = generateMockDraws();

export function deriveStats(draws: Draw[]): DerivedStats {
  const totalDraws = draws.length;
  const todayDate = draws[0]?.date ?? '';

  const allTimeRand = mulberry32(20260508);
  const allTimeFreq = new Array(100).fill(0) as number[];
  for (let i = 0; i < totalDraws; i++) allTimeFreq[Math.floor(allTimeRand() * 100)]++;
  [27, 69, 42, 88, 14, 7, 99, 55].forEach(n => { allTimeFreq[n] += 4 + Math.floor(allTimeRand() * 5); });
  const allTimeMax = Math.max(...allTimeFreq);
  const allTimeTop: FreqEntry[] = [...allTimeFreq.map((c, n) => ({ n, c }))].sort((a, b) => b.c - a.c).slice(0, 5);
  const allTimeBot: FreqEntry[] = [...allTimeFreq.map((c, n) => ({ n, c }))].sort((a, b) => a.c - b.c).slice(0, 5);

  const todayRand = mulberry32(20265082);
  const todayFreq = new Array(100).fill(0) as number[];
  for (let i = 0; i < 24; i++) todayFreq[Math.floor(todayRand() * 100)]++;
  todayFreq[21] = Math.max(todayFreq[21], 3);
  const todayMax = Math.max(...todayFreq);
  const todayTop: FreqEntry[] = [...todayFreq.map((c, n) => ({ n, c }))].sort((a, b) => b.c - a.c).slice(0, 5);

  const back2Freq = new Array(100).fill(0) as number[];
  draws.forEach(d => { back2Freq[parseInt(d.back2, 10)]++; });
  [27, 69, 42, 88, 14, 7].forEach(n => { back2Freq[n] += 3; });
  [33, 11, 90].forEach(n => { back2Freq[n] = Math.max(0, back2Freq[n] - 2); });
  const back2Max = Math.max(...back2Freq);
  const back2Top: FreqEntry[] = [...back2Freq.map((c, n) => ({ n, c }))].sort((a, b) => b.c - a.c).slice(0, 10);

  return {
    draws, totalDraws, todayDate,
    allTimeFreq, allTimeMax, allTimeTop, allTimeBot,
    todayFreq, todayMax, todayTop,
    back2Freq, back2Max, back2Top,
  };
}
