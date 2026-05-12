import type { ColorKind } from './types';

/** OKLCH color ramp keyed to t∈[0,1] and a semantic kind. */
export function rampColor(t: number, kind: ColorKind): string {
  if (t <= 0.001) return '#1d2230';
  if (kind === 'warm') {
    const L = 0.32 + t * 0.55;
    const C = 0.05 + t * 0.14;
    const H = 70 - t * 15;
    return `oklch(${L} ${C} ${H})`;
  }
  if (kind === 'diff-pos') {
    const L = 0.32 + t * 0.55;
    return `oklch(${L} ${0.04 + t * 0.13} 150)`;
  }
  if (kind === 'diff-neg') {
    const L = 0.32 + t * 0.55;
    return `oklch(${L} ${0.04 + t * 0.13} 25)`;
  }
  const L = 0.32 + t * 0.55;
  const C = 0.04 + t * 0.12;
  const H = 250 - t * 30;
  return `oklch(${L} ${C} ${H})`;
}
