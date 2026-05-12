import { db } from './index';
import type { Draw } from '../data/types';
import { fmt2 } from '../data/stats';

// Newest-first array. Ordering by primary key 'date' is alphabetical
// ("01 Apr 2007"), which is not chronological, so we sort by [y,m,d] in JS.
export async function getAllDraws(): Promise<Draw[]> {
  const all = await db.draws.toArray();
  all.sort((a, b) => {
    if (a.y !== b.y) return b.y - a.y;
    if (a.m !== b.m) return b.m - a.m;
    return b.d - a.d;
  });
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
