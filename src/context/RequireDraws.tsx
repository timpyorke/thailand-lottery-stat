import type { ReactNode } from 'react';
import { useDrawsContext } from './DrawsContext';

interface RequireDrawsProps {
  fallback: ReactNode;
  children: ReactNode;
}

/**
 * Render `fallback` until the IndexedDB seed + initial query resolve. Once
 * derived stats are available, children may call useDraws() without guards.
 */
export function RequireDraws({ fallback, children }: RequireDrawsProps) {
  const stats = useDrawsContext();
  return stats ? <>{children}</> : <>{fallback}</>;
}
