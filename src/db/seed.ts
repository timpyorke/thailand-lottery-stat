import { db } from './index';
import type { Draw } from '@/domain/types';
import { SEED_VERSION } from '@/domain/constants';

const SEED_KEY = 'seedVersion';

let seedPromise: Promise<void> | null = null;

export function seedIfEmpty(): Promise<void> {
  if (!seedPromise) seedPromise = doSeed();
  return seedPromise;
}

async function doSeed(): Promise<void> {
  const existing = await db.meta.get(SEED_KEY);
  if (existing?.value === SEED_VERSION) return;

  const res = await fetch('/draws.json', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Failed to fetch draws.json: ${res.status}`);
  const draws = (await res.json()) as Draw[];

  await db.transaction('rw', db.draws, db.meta, async () => {
    await db.draws.clear();
    await db.draws.bulkAdd(draws);
    await db.meta.put({ key: SEED_KEY, value: SEED_VERSION });
  });
}
