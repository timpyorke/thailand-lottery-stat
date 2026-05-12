import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { DerivedStats } from '../data/types';
import { deriveStats } from '../data/stats';
import { getAllDraws } from '../db/queries';
import { seedIfEmpty } from '../db/seed';
import { syncMissingDraws } from '../db/sync';

const DrawsContext = createContext<DerivedStats | null>(null);

export function DrawsProvider({ children }: { children: ReactNode }) {
  const draws = useLiveQuery(async () => {
    await seedIfEmpty();
    // Fire-and-forget: any draws inserted will trigger this useLiveQuery to
    // re-run automatically because it touches db.draws.
    void syncMissingDraws().then(r => {
      if (r.added) console.info(`[sync] +${r.added} draw${r.added === 1 ? '' : 's'}`);
    }).catch(e => console.warn('[sync] failed:', e));
    return getAllDraws();
  }, []);

  const value = useMemo(
    () => (draws ? deriveStats(draws) : null),
    [draws],
  );

  return <DrawsContext.Provider value={value}>{children}</DrawsContext.Provider>;
}

export function useDrawsRaw(): DerivedStats | null {
  return useContext(DrawsContext);
}

export function useDraws(): DerivedStats {
  const ctx = useContext(DrawsContext);
  if (!ctx) throw new Error('useDraws must be used after DrawsProvider has finished loading');
  return ctx;
}
