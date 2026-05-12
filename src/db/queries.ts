import { db } from './index';
import type { Draw } from '@/domain/types';
import { cmpDraw, fmt2 } from '@/domain/format';

/**
 * Newest-first array. Primary-key ordering is alphabetical on the display
 * string ("01 Apr 2007"), not chronological, so we sort by (y,m,d) in JS.
 */
export async function getAllDraws(): Promise<Draw[]> {
  const all = await db.draws.toArray();
  all.sort((a, b) => -cmpDraw(a, b));
  return all;
}

export function drawsWhereBack2(n: number): Promise<Draw[]> {
  return db.draws.where('back2').equals(fmt2(n)).toArray();
}

export function sameCalendarDate(m: number, d: number): Promise<Draw[]> {
  return db.draws.where('[m+d]').equals([m, d]).toArray();
}

export function putDraw(draw: Draw): Promise<string> {
  return db.draws.put(draw);
}

export function deleteDraw(date: string): Promise<void> {
  return db.draws.delete(date);
}
