import type { ReactNode } from 'react';

interface SectionLabelProps {
  tag: string;
  title: ReactNode;
  sub?: string;
  accent: string;
  right?: ReactNode;
}

export function SectionLabel({ tag, title, sub, accent, right }: SectionLabelProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 18, gap: 16 }}>
      <div>
        <div className="mono" style={{
          fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: accent, marginBottom: 6,
          display: 'flex', alignItems: 'center', gap: 6,
        }}>
          <span style={{ display: 'inline-block', width: 6, height: 6, background: accent, borderRadius: 1 }}></span>
          {tag}
        </div>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>{title}</h2>
        {sub && <div style={{ fontSize: 13, color: 'var(--ink-dim)', marginTop: 4 }}>{sub}</div>}
      </div>
      {right}
    </div>
  );
}
