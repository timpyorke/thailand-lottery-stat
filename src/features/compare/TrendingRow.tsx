import { rampColor } from '@/domain/color';
import { fmt2 } from '@/domain/format';

interface TrendingRowProps {
  rank: number;
  n: number;
  v: number;
  max: number;
  direction: 'up' | 'down';
}

export function TrendingRow({ rank, n, v, max, direction }: TrendingRowProps) {
  const t = max > 0 ? Math.abs(v) / max : 0;
  const kind = direction === 'up' ? 'diff-pos' : 'diff-neg';
  const valueColor = direction === 'up' ? 'var(--pos)' : 'var(--neg)';
  const chipInk = direction === 'up' ? '#0a1a10' : '#1a0a0a';
  const sign = direction === 'up' ? '+' : '';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: '1px dashed var(--line)' }}>
      <span className="mono" style={{ fontSize: 10, color: 'var(--ink-mute)', width: 18 }}>{String(rank).padStart(2, '0')}</span>
      <div style={{ width: 30, height: 30, borderRadius: 6, background: rampColor(t, kind), display: 'grid', placeItems: 'center' }}>
        <span className="mono" style={{ fontSize: 11, fontWeight: 600, color: t > 0.55 ? chipInk : '#fff' }}>{fmt2(n)}</span>
      </div>
      <div style={{ flex: 1, height: 6, background: 'var(--bg-2)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ width: `${t * 100}%`, height: '100%', background: rampColor(Math.max(0.4, t), kind) }} />
      </div>
      <span className="mono" style={{ fontSize: 11, color: valueColor, minWidth: 54, textAlign: 'right' }}>{sign}{v.toFixed(2)}/100</span>
    </div>
  );
}
