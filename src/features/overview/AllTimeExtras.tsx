import { fmt2 } from '@/domain/format';
import type { FreqEntry } from '@/domain/types';
import { Kpi } from '@/ui';

interface AllTimeExtrasProps {
  allTimeTop: FreqEntry[];
  allTimeBot: FreqEntry[];
  totalDraws: number;
  oldestDate: string;
}

export function AllTimeExtras({ allTimeTop, allTimeBot, totalDraws, oldestDate }: AllTimeExtrasProps) {
  const expected = totalDraws / 100;
  const hot = allTimeTop[0];
  const cold = allTimeBot[0];
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <Kpi label="งวดทั้งหมด" value={totalDraws.toLocaleString()} sub={`ตั้งแต่ ${oldestDate}`} mono />
      <Kpi label="ออกบ่อยสุด" value={fmt2(hot.n)} sub={`${hot.c} ครั้ง · ${(hot.c / expected).toFixed(2)}×`} mono />
      <Kpi label="ออกน้อยสุด" value={fmt2(cold.n)} sub={`${cold.c} ครั้ง · ${(cold.c / expected).toFixed(2)}×`} mono />
      <Kpi label="ที่คาดไว้" value={expected.toFixed(1)} sub="ครั้งต่อเลข" mono />
    </div>
  );
}
