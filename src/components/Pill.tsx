import type { ReactNode } from 'react';

interface PillProps {
  children: ReactNode;
  accent?: string;
  dashed?: boolean;
}

export function Pill({ children, accent, dashed }: PillProps) {
  return (
    <span className="mono" style={{
      fontSize: 11, padding: '4px 8px', borderRadius: 6,
      border: dashed ? '1px dashed var(--line-2)' : '1px solid var(--line-2)',
      color: accent ?? 'var(--ink-dim)',
      background: 'transparent',
    }}>
      {children}
    </span>
  );
}
