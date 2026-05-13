import type { Draw } from '@/domain/types';
import type { YearPeriod } from '@/domain/constants';

const YEARS_FOR: Record<Exclude<YearPeriod, 'All-time'>, number> = {
  'Last 10y': 10,
  'Last 5y': 5,
  'Last 1y': 1,
};

/**
 * Newest-first slice of draws inside an N-year window relative to the most
 * recent draw. `All-time` returns the input untouched.
 */
export function filterByYearPeriod(draws: Draw[], period: YearPeriod): Draw[] {
  if (period === 'All-time' || draws.length === 0) return draws;
  const years = YEARS_FOR[period];
  const newest = draws[0];
  const cutoffYear = newest.y - years;
  return draws.filter(d => d.y > cutoffYear || (d.y === cutoffYear && (d.m > newest.m || (d.m === newest.m && d.d >= newest.d))));
}
