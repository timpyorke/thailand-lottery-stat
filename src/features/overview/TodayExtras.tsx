import type { Draw } from '@/domain/types';
import { Kpi } from '@/ui';

export function TodayExtras({ latest }: { latest: Draw }) {
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <Kpi label="เลขท้าย 2 หลักล่าสุด" value={latest.back2 || '--'} sub="เพิ่งออก" mono />
      <Kpi label="หน้า 3 ตัว" value={latest.f3.length ? latest.f3.join(' · ') : '—'} sub="งวดล่าสุด" mono />
      <Kpi label="หลัง 3 ตัว" value={latest.b3.length ? latest.b3.slice(0, 2).join(' · ') : '—'} sub="งวดล่าสุด" mono />
      <Kpi label="รางวัลที่ 1" value={latest.first || '--'} sub="6 หลัก · รางวัลใหญ่" mono />
    </div>
  );
}
