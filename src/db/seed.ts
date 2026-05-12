import { db } from './index';
import type { Draw } from '../data/types';

const SEED_KEY = 'seedVersion';
const CURRENT_SEED = 1;

let seedPromise: Promise<void> | null = null;

export function seedIfEmpty(): Promise<void> {
  if (!seedPromise) seedPromise = doSeed();
  return seedPromise;
}

async function doSeed(): Promise<void> {
  const existing = await db.meta.get(SEED_KEY);
  if (existing?.value === CURRENT_SEED) return;
  const count = await db.draws.count();
  if (count > 0) {
    await db.meta.put({ key: SEED_KEY, value: CURRENT_SEED });
    return;
  }
  const res = await fetch('/draws.json', { cache: 'force-cache' });
  if (!res.ok) throw new Error(`Failed to fetch draws.json: ${res.status}`);
  const draws = (await res.json()) as Draw[];
  await db.transaction('rw', db.draws, db.meta, async () => {
    await db.draws.bulkAdd(draws);
    await db.meta.put({ key: SEED_KEY, value: CURRENT_SEED });
  });
}
