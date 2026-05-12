import type { Draw } from '@/domain/types';
import { back2Num } from '@/domain/format';

/**
 * Back-2 frequency over the most-recent `count` draws. `draws` must be
 * newest-first (matches DrawsProvider output).
 */
export function back2FreqLast(draws: Draw[], count: number): number[] {
  const f = new Array(100).fill(0) as number[];
  const slice = draws.slice(0, Math.min(count, draws.length));
  for (const d of slice) {
    const n = back2Num(d);
    if (n !== null) f[n]++;
  }
  return f;
}
