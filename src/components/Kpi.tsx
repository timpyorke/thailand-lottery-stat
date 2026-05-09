import type { ReactNode } from 'react';

interface KpiProps {
  label: string;
  value: ReactNode;
  sub?: string;
  trend?: number;
  mono?: boolean;
}

export function Kpi({ label, value, sub, trend, mono }: KpiProps) {
  return (
    <div style={{
      flex: '1 1 0', minWidth: 0,
      padding: '16px 18px', border: '1px solid var(--line)', borderRadius: 10, background: 'var(--panel)',
      display: 'flex', flexDirection: 'column', gap: 6,
    }}>
      <div style={{ fontSize: 11, color: 'var(--ink-mute)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{label}</div>
      <div className={mono ? 'mono' : ''} style={{ fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1 }}>{value}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--ink-dim)' }}>
        {trend !== undefined && (
          <span className="mono" style={{
            color: trend >= 0 ? 'var(--pos)' : 'var(--neg)', fontSize: 11,
            padding: '2px 6px', borderRadius: 4,
            background: trend >= 0 ? 'rgba(120,200,150,0.08)' : 'rgba(220,120,120,0.08)',
          }}>
            {trend >= 0 ? '▲' : '▼'} {Math.abs(trend).toFixed(2)}%
          </span>
        )}
        <span>{sub}</span>
      </div>
    </div>
  );
}
