import Dexie, { type Table } from 'dexie';
import type { Draw } from '../data/types';

interface MetaRow {
  key: string;
  value: unknown;
}

export class LotteryDB extends Dexie {
  draws!: Table<Draw, string>;
  meta!: Table<MetaRow, string>;

  constructor() {
    super('thailand-lottery');
    this.version(1).stores({
      // & = unique primary key. [m+d] indexes same-calendar-date lookups across years.
      draws: '&date, y, m, d, back2, [m+d]',
      meta: '&key',
    });
  }
}

export const db = new LotteryDB();

if (import.meta.env.DEV) {
  (window as unknown as { __db: LotteryDB }).__db = db;
  // Lazy-import sync to avoid a circular module load; it imports `db` from here.
  void import('./sync').then(({ syncMissingDraws }) => {
    (window as unknown as { __sync: typeof syncMissingDraws }).__sync = syncMissingDraws;
  });
}
