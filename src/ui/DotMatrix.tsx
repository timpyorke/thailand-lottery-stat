import { rampColor } from '@/domain/color';
import { fmt2 } from '@/domain/format';
import type { ColorKind } from '@/domain/types';

interface DotMatrixProps {
  freq: number[];
  max: number;
  kind: ColorKind;
  highlight?: number[];
  hovered?: number | null;
  setHovered?: (n: number | null) => void;
  cell?: number;
  gap?: number;
  mode?: string;
}

export function DotMatrix({ freq, max, kind, highlight, hovered, setHovered, cell = 38, gap = 4, mode }: DotMatrixProps) {
  const size = 10 * cell + 9 * gap;
  return (
    <div style={{ display: 'flex', gap: 18 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap, paddingTop: 18 }}>
        {Array.from({ length: 10 }, (_, r) => (
          <div key={r} className="mono" style={{ height: cell, display: 'grid', placeItems: 'center', fontSize: 10, color: 'var(--ink-mute)', width: 14 }}>{r}</div>
        ))}
      </div>
      <div>
        <div style={{ display: 'flex', gap, marginBottom: 4 }}>
          {Array.from({ length: 10 }, (_, c) => (
            <div key={c} className="mono" style={{ width: cell, textAlign: 'center', fontSize: 10, color: 'var(--ink-mute)' }}>{c}</div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(10, ${cell}px)`, gap, width: size }}>
          {Array.from({ length: 100 }, (_, i) => {
            const tens = Math.floor(i / 10);
            const units = i % 10;
            const n = tens * 10 + units;
            const c = freq[n];
            const t = max > 0 ? Math.abs(c) / max : 0;
            const isHi = highlight?.includes(n) ?? false;
            const isHover = hovered === n;
            const cellKind: ColorKind = mode === 'diff' ? (c >= 0 ? 'diff-pos' : 'diff-neg') : kind;
            return (
              <button
                key={n}
                onMouseEnter={() => setHovered?.(n)}
                onMouseLeave={() => setHovered?.(null)}
                title={`${fmt2(n)} — ${c}`}
                style={{
                  width: cell, height: cell, borderRadius: 6,
                  background: rampColor(t, cellKind),
                  border: isHi
                    ? `1.5px solid ${kind === 'warm' ? 'var(--gold)' : 'var(--cool)'}`
                    : '1px solid rgba(255,255,255,0.04)',
                  boxShadow: isHi
                    ? `0 0 0 2px rgba(0,0,0,0.4),0 0 14px ${kind === 'warm' ? 'oklch(0.78 0.16 60 / .55)' : 'oklch(0.70 0.10 230 / .55)'}`
                    : isHover ? '0 0 0 1.5px rgba(255,255,255,0.35)' : 'none',
                  transition: 'transform 120ms ease, box-shadow 120ms ease',
                  transform: isHover ? 'scale(1.06)' : 'scale(1)',
                  position: 'relative', padding: 0, cursor: 'pointer', display: 'grid', placeItems: 'center',
                }}
              >
                <span className="mono" style={{
                  fontSize: 11, fontWeight: 500, letterSpacing: '-0.02em',
                  color: t > 0.55 ? 'rgba(20,18,12,0.9)' : t > 0.15 ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.32)',
                }}>
                  {fmt2(n)}
                </span>
                {isHi && (
                  <span style={{
                    position: 'absolute', top: 3, right: 3, width: 5, height: 5, borderRadius: 99,
                    background: kind === 'warm' ? 'var(--gold)' : 'var(--cool)',
                    boxShadow: `0 0 8px ${kind === 'warm' ? 'var(--gold)' : 'var(--cool)'}`,
                  }} />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
