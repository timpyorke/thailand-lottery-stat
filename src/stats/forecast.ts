import type { Draw } from '@/domain/types';
import { back2Num } from '@/domain/format';
import { back2Freq } from '@/stats/derive';
import { back2FreqLast } from '@/stats/periods';
import { TOP_N_WIDE } from '@/domain/constants';

export const PRESETS = ['Balanced', 'Hot', 'Due', 'Calendar'] as const;
export type Preset = typeof PRESETS[number];

export interface Weights { F: number; M: number; G: number; C: number; X: number }

export const PRESET_WEIGHTS: Record<Preset, Weights> = {
  Balanced: { F: 0.20, M: 0.20, G: 0.20, C: 0.20, X: 0.20 },
  Hot:      { F: 0.30, M: 0.40, G: 0.05, C: 0.10, X: 0.15 },
  Due:      { F: 0.15, M: 0.05, G: 0.50, C: 0.10, X: 0.20 },
  Calendar: { F: 0.20, M: 0.10, G: 0.05, C: 0.50, X: 0.15 },
};

const RECENT_WINDOW = 24;

export interface SignalScores { F: number[]; M: number[]; G: number[]; C: number[]; X: number[] }

export interface ForecastTopRow {
  n: number;
  score: number;
  parts: Weights; // each entry is weight*signal (already scaled)
}

export interface ForecastResult {
  signals: SignalScores;
  weighted: SignalScores;
  composite: number[];
  top: ForecastTopRow[];
  weights: Weights;
}

const ZERO_100 = () => new Array<number>(100).fill(0);

function minMaxNormalize(values: number[]): number[] {
  let min = Infinity, max = -Infinity;
  for (const v of values) {
    if (v < min) min = v;
    if (v > max) max = v;
  }
  if (!Number.isFinite(min) || max - min <= 0) return values.map(() => 0);
  const span = max - min;
  return values.map(v => (v - min) / span);
}

/** F: lifetime hit count, normalized [0,1] across 00–99. */
function signalFrequency(draws: Draw[]): number[] {
  return minMaxNormalize(back2Freq(draws));
}

/**
 * M: recent uptrend. recentRate − lifetimeRate, normalized so the strongest
 * positive uplift maps to 1, strongest downside to 0.
 */
function signalMomentum(draws: Draw[]): number[] {
  if (draws.length === 0) return ZERO_100();
  const recent = back2FreqLast(draws, RECENT_WINDOW);
  const all = back2Freq(draws);
  const recentN = Math.min(RECENT_WINDOW, draws.length);
  const recentScale = recentN > 0 ? 100 / recentN : 0;
  const allScale = draws.length > 0 ? 100 / draws.length : 0;
  const delta = recent.map((r, n) => r * recentScale - all[n] * allScale);
  return minMaxNormalize(delta);
}

/**
 * G: gap pressure. (draws-since-last-hit) / (lifetime average gap). >1 = overdue.
 * Never-drawn numbers get max pressure. Most-overdue → 1.
 */
function signalGap(draws: Draw[]): number[] {
  if (draws.length === 0) return ZERO_100();
  const lastSeen = new Array<number>(100).fill(-1);
  const hits = back2Freq(draws);
  for (let i = 0; i < draws.length; i++) {
    const n = back2Num(draws[i]);
    if (n !== null && lastSeen[n] === -1) lastSeen[n] = i;
  }
  const pressure = lastSeen.map((idx, n) => {
    const since = idx === -1 ? draws.length : idx;
    const avgGap = hits[n] > 0 ? draws.length / hits[n] : draws.length;
    return since / avgGap;
  });
  return minMaxNormalize(pressure);
}

/** C: hit count on the same (month, day) historically. Pre-counted by caller. */
function signalCalendar(calendarFreq: number[]): number[] {
  return minMaxNormalize(calendarFreq);
}

/**
 * X: co-occurrence with the latest drawn back2 — how often each n followed it
 * historically. Counts ordered pairs (i-1, i) where back2(i-1) === latest.
 */
function signalCooccurrence(draws: Draw[]): number[] {
  if (draws.length < 2) return ZERO_100();
  const latest = back2Num(draws[0]);
  if (latest === null) return ZERO_100();
  const co = new Array<number>(100).fill(0);
  // draws is newest-first, so "i followed i+1" chronologically (i+1 older, i newer).
  // We count: when the older neighbour's back2 === latest, the newer side is the "follower".
  for (let i = 0; i < draws.length - 1; i++) {
    const older = back2Num(draws[i + 1]);
    if (older !== latest) continue;
    const newer = back2Num(draws[i]);
    if (newer !== null) co[newer]++;
  }
  return minMaxNormalize(co);
}

export function buildForecast(draws: Draw[], calendarFreq: number[], preset: Preset): ForecastResult {
  const weights = PRESET_WEIGHTS[preset];

  const signals: SignalScores = {
    F: signalFrequency(draws),
    M: signalMomentum(draws),
    G: signalGap(draws),
    C: signalCalendar(calendarFreq),
    X: signalCooccurrence(draws),
  };

  const weighted: SignalScores = {
    F: signals.F.map(v => v * weights.F),
    M: signals.M.map(v => v * weights.M),
    G: signals.G.map(v => v * weights.G),
    C: signals.C.map(v => v * weights.C),
    X: signals.X.map(v => v * weights.X),
  };

  const composite = new Array<number>(100).fill(0).map((_, n) =>
    weighted.F[n] + weighted.M[n] + weighted.G[n] + weighted.C[n] + weighted.X[n],
  );

  const top: ForecastTopRow[] = composite
    .map((score, n) => ({
      n, score,
      parts: {
        F: weighted.F[n], M: weighted.M[n], G: weighted.G[n], C: weighted.C[n], X: weighted.X[n],
      },
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, TOP_N_WIDE);

  return { signals, weighted, composite, top, weights };
}
