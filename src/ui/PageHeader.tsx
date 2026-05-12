import type { ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  sub?: string;
  controls?: ReactNode;
}

export function PageHeader({ eyebrow, title, sub, controls }: PageHeaderProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
      <div>
        <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>{eyebrow}</div>
        <h1 style={{ margin: '6px 0 0', fontSize: 30, fontWeight: 600, letterSpacing: '-0.02em' }}>{title}</h1>
        {sub && <div style={{ fontSize: 13, color: 'var(--ink-dim)', marginTop: 4, maxWidth: 780 }}>{sub}</div>}
      </div>
      {controls && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{controls}</div>}
    </div>
  );
}
