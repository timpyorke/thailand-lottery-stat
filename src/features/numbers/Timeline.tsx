import { back2Num } from '@/domain/format';
import type { Draw } from '@/domain/types';

const RECENT_DRAW_COUNT = 60;

export function Timeline({ n, draws }: { n: number; draws: Draw[] }) {
  const slice = draws.slice(0, RECENT_DRAW_COUNT);
  return (
    <div>
      <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 8 }}>
        {RECENT_DRAW_COUNT} งวดล่าสุด · ครั้งที่ออก
      </div>
      <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        {slice.map((d, i) => {
          const hit = back2Num(d) === n;
          return <div key={i} title={`${d.date} · ${d.back2}`} style={{
            width: 18, height: 24, borderRadius: 3,
            background: hit ? 'var(--gold)' : 'var(--panel-2)',
            border: hit ? '1px solid var(--gold)' : '1px solid var(--line)',
            boxShadow: hit ? '0 0 8px rgba(217,170,90,0.6)' : 'none',
          }} />;
        })}
      </div>
    </div>
  );
}
