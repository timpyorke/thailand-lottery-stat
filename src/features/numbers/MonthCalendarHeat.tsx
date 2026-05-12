import { useMemo } from 'react';
import { rampColor } from '@/domain/color';
import { MONTHS, back2Num } from '@/domain/format';
import type { Draw } from '@/domain/types';

/**
 * Seasonality grid: H1 = draws on/before 15th, H2 = draws on/after 16th.
 * Cell = number of draws where back2 === n in that (half, month) bucket.
 */
export function MonthCalendarHeat({ n, draws }: { n: number; draws: Draw[] }) {
  const grid = useMemo(() => {
    const g: number[][] = [Array(12).fill(0), Array(12).fill(0)];
    for (const d of draws) {
      if (back2Num(d) !== n) continue;
      const half = d.d <= 15 ? 0 : 1;
      g[half][d.m]++;
    }
    return g;
  }, [n, draws]);
  const max = Math.max(1, ...grid.flat());
  return (
    <div>
      <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 8 }}>
        Seasonality · monthly halves (max {max})
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '40px repeat(12,1fr)', gap: 4, alignItems: 'center' }}>
        <div></div>
        {MONTHS.map(m => <div key={m} className="mono" style={{ fontSize: 9, color: 'var(--ink-mute)', textAlign: 'center' }}>{m.slice(0, 1)}</div>)}
        {[0, 1].map(half => (
          <div key={half} style={{ display: 'contents' }}>
            <div className="mono" style={{ fontSize: 9, color: 'var(--ink-mute)' }}>{half === 0 ? 'H1' : 'H2'}</div>
            {MONTHS.map((m, mi) => {
              const v = grid[half][mi];
              const t = v / max;
              return <div key={m + half} title={`${m} · ${half === 0 ? 'H1' : 'H2'} · ${v} hit${v === 1 ? '' : 's'}`} style={{ height: 18, borderRadius: 3, background: rampColor(t, 'warm') }} />;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
