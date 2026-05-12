import Dexie, { type Table } from 'dexie';
import type { Draw } from '@/domain/types';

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
  window.__db = db;
  // Lazy-import to avoid a circular module load with sync.ts.
  void import('./sync').then(({ syncMissingDraws }) => {
    window.__sync = syncMissingDraws;
  });
}
