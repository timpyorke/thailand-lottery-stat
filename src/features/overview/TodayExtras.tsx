import type { Draw } from '@/domain/types';
import { Kpi } from '@/ui';

export function TodayExtras({ latest }: { latest: Draw }) {
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <Kpi label="Last 2-digit back" value={latest.back2 || '--'} sub="just drawn" mono />
      <Kpi label="3-digit front" value={latest.f3.length ? latest.f3.join(' · ') : '—'} sub="latest draw" mono />
      <Kpi label="3-digit back" value={latest.b3.length ? latest.b3.slice(0, 2).join(' · ') : '—'} sub="latest draw" mono />
      <Kpi label="First prize" value={latest.first || '--'} sub="6-digit · grand" mono />
    </div>
  );
}
