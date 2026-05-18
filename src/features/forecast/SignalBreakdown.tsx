import type { Weights } from '@/stats/forecast';

interface SignalBreakdownProps {
  parts: Weights;
  total: number;
}

const SEGMENTS: { key: keyof Weights; color: string; label: string }[] = [
  { key: 'F', color: 'oklch(0.74 0.14 70)',  label: 'ความถี่' },
  { key: 'M', color: 'oklch(0.70 0.13 35)',  label: 'โมเมนตัม' },
  { key: 'G', color: 'oklch(0.68 0.13 320)', label: 'ช่องว่าง' },
  { key: 'C', color: 'oklch(0.68 0.10 220)', label: 'ปฏิทิน' },
  { key: 'X', color: 'oklch(0.72 0.13 150)', label: 'ออกร่วม' },
];

export function SignalBreakdown({ parts, total }: SignalBreakdownProps) {
  const denom = total > 0 ? total : 1;
  return (
    <div style={{ display: 'flex', height: 8, borderRadius: 4, overflow: 'hidden', background: 'var(--bg-2)' }}>
      {SEGMENTS.map(s => {
        const w = (parts[s.key] / denom) * 100;
        if (w <= 0) return null;
        return (
          <span
            key={s.key}
            title={`${s.label} · ${parts[s.key].toFixed(3)}`}
            style={{ width: `${w}%`, height: '100%', background: s.color }}
          />
        );
      })}
    </div>
  );
}

export function SignalLegend() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      {SEGMENTS.map(s => (
        <div key={s.key} className="mono" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: 'var(--ink-mute)' }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: s.color }} />
          {s.label}
        </div>
      ))}
    </div>
  );
}
