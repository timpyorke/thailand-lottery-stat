import { rampColor } from '@/domain/color';
import type { ColorKind } from '@/domain/types';

interface LegendProps {
  kind: ColorKind;
  maxLabel: string;
  minLabel: string;
  stops?: number;
}

export function Legend({ kind, maxLabel, minLabel, stops: stopsCount = 8 }: LegendProps) {
  const stops = Array.from({ length: stopsCount }, (_, i) => i / (stopsCount - 1));
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span className="mono" style={{ fontSize: 10, color: 'var(--ink-mute)' }}>{minLabel}</span>
      <div style={{ display: 'flex', gap: 2 }}>
        {stops.map(t => (
          <div key={t} style={{ width: 14, height: 8, borderRadius: 2, background: rampColor(t, kind) }} />
        ))}
      </div>
      <span className="mono" style={{ fontSize: 10, color: 'var(--ink-mute)' }}>{maxLabel}</span>
    </div>
  );
}
