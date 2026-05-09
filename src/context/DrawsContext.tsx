import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import type { DerivedStats } from '../data/types';
import { MOCK_DRAWS, deriveStats } from '../data/stats';

const DrawsContext = createContext<DerivedStats | null>(null);

export function DrawsProvider({ children }: { children: ReactNode }) {
  const value = useMemo(() => deriveStats(MOCK_DRAWS), []);
  return <DrawsContext.Provider value={value}>{children}</DrawsContext.Provider>;
}

export function useDraws(): DerivedStats {
  const ctx = useContext(DrawsContext);
  if (!ctx) throw new Error('useDraws must be used within DrawsProvider');
  return ctx;
}
