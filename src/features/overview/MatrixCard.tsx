import { useState } from 'react';
import type { ReactNode } from 'react';
import { rampColor } from '@/domain/color';
import { fmt2 } from '@/domain/format';
import type { ColorKind, FreqEntry } from '@/domain/types';
import { Card, DotMatrix, Legend, Pill, RankItem, SectionLabel } from '@/ui';

interface MatrixCardProps {
  kind: ColorKind;
  title: string;
  tag: string;
  sub: string;
  freq: number[];
  max: number;
  total: number;
  accent: string;
  highlight?: number[];
  hot: FreqEntry[];
  cold?: FreqEntry[];
  extras?: ReactNode;
}

export function MatrixCard({ kind, title, tag, sub, freq, max, total, accent, highlight, hot, cold, extras }: MatrixCardProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const detail = hovered != null
    ? { n: hovered, c: freq[hovered] }
    : (highlight ? { n: highlight[0], c: freq[highlight[0]] } : { n: null as number | null, c: null as number | null });
  const expected = total / 100;

  return (
    <Card style={{ flex: 1, width: '100%' }}>
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: `radial-gradient(800px 200px at 80% -50px, ${kind === 'warm' ? 'rgba(217,170,90,0.10)' : 'rgba(110,150,220,0.10)'}, transparent 60%)`,
      }} />
      <SectionLabel tag={tag} title={title} sub={sub} accent={accent} />
      {extras}
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 28, alignItems: 'flex-start' }}>
        <DotMatrix freq={freq} max={max} kind={kind} highlight={highlight} hovered={hovered} setHovered={setHovered} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <div style={{
            border: '1px solid var(--line-2)', borderRadius: 10, padding: '14px 16px', background: 'var(--bg-2)',
            display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14, minHeight: 200,
          }}>
            <div style={{
              width: 54, height: 54, borderRadius: 8,
              background: detail.n != null ? rampColor(freq[detail.n] / max, kind) : 'var(--panel-2)',
              display: 'grid', placeItems: 'center', border: '1px solid var(--line-2)',
            }}>
              <span className="mono" style={{ fontSize: 20, fontWeight: 600, color: detail.n != null && freq[detail.n] / max > 0.55 ? '#1a140a' : '#fff' }}>
                {detail.n != null ? fmt2(detail.n) : '--'}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--ink-mute)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                {hovered == null && highlight ? 'Latest draw · 2-digit back' : 'Number detail'}
              </div>
              <div className="mono" style={{ fontSize: 14, color: 'var(--ink)' }}>
                {detail.n != null && detail.c != null
                  ? `${detail.c} hit${detail.c === 1 ? '' : 's'} · ${(detail.c / total * 100).toFixed(2)}% of draws`
                  : 'hover any cell'}
              </div>
              <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>
                {detail.n != null && detail.c != null
                  ? `expected ≈ ${expected.toFixed(2)} · Δ ${(detail.c - expected >= 0 ? '+' : '')}${(detail.c - expected).toFixed(2)}`
                  : `total draws sampled: ${total}`}
              </div>
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase' }}>Top hits</span>
              <Legend kind={kind} minLabel="0" maxLabel={`${max}`} />
            </div>
            <div>
              {hot.map((it, i) => <RankItem key={it.n} rank={i + 1} n={it.n} c={it.c} max={max} kind={kind} />)}
            </div>
          </div>
          {cold && (
            <div>
              <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>Cold tail</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {cold.map(it => <Pill key={it.n} dashed>{fmt2(it.n)} · {it.c}</Pill>)}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
