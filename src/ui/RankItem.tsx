import { rampColor } from '@/domain/color';
import { fmt2 } from '@/domain/format';
import type { ColorKind } from '@/domain/types';

interface RankItemProps {
  rank: number;
  n: number;
  c: number;
  max: number;
  kind: ColorKind;
  suffix?: string;
}

export function RankItem({ rank, n, c, max, kind, suffix }: RankItemProps) {
  const t = max > 0 ? c / max : 0;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: '1px dashed var(--line)' }}>
      <span className="mono" style={{ fontSize: 10, color: 'var(--ink-mute)', width: 18 }}>{String(rank).padStart(2, '0')}</span>
      <div style={{ width: 30, height: 30, borderRadius: 6, background: rampColor(t, kind), display: 'grid', placeItems: 'center' }}>
        <span className="mono" style={{ fontSize: 11, fontWeight: 600, color: t > 0.55 ? '#1a140a' : '#fff' }}>{fmt2(n)}</span>
      </div>
      <div style={{ flex: 1, height: 6, background: 'var(--bg-2)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ width: `${t * 100}%`, height: '100%', background: rampColor(Math.max(0.4, t), kind) }} />
      </div>
      <span className="mono" style={{ fontSize: 11, color: 'var(--ink)', minWidth: 24, textAlign: 'right' }}>{c}{suffix ?? ''}</span>
    </div>
  );
}
