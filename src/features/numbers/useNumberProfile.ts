import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Draw } from '@/domain/types';
import { drawsWhereBack2 } from '@/db/queries';
import { buildNumberProfile, type NumberProfile } from '@/stats/numberProfile';

/** Maps draw.date → its index in the newest-first array. Cached per draws. */
function useDateIndex(draws: Draw[]): Map<string, number> {
  return useMemo(() => {
    const m = new Map<string, number>();
    for (let i = 0; i < draws.length; i++) m.set(draws[i].date, i);
    return m;
  }, [draws]);
}

/**
 * Single-number profile shown in the Numbers tab. Uses the back2 index for
 * the hit-row lookup, then composes the pure profile builder.
 */
export function useNumberProfile(selected: number, draws: Draw[]): NumberProfile {
  const dateIndex = useDateIndex(draws);
  const hitRows = useLiveQuery(() => drawsWhereBack2(selected), [selected]);
  return useMemo(
    () => buildNumberProfile(selected, hitRows, draws, dateIndex),
    [selected, draws, hitRows, dateIndex],
  );
}
