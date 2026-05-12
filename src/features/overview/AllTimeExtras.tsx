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
      <Kpi label="Total draws" value={totalDraws.toLocaleString()} sub={`since ${oldestDate}`} mono />
      <Kpi label="Hottest" value={fmt2(hot.n)} sub={`${hot.c} hits · ${(hot.c / expected).toFixed(2)}×`} mono />
      <Kpi label="Coldest" value={fmt2(cold.n)} sub={`${cold.c} hits · ${(cold.c / expected).toFixed(2)}×`} mono />
      <Kpi label="Expected" value={expected.toFixed(1)} sub="hits per number" mono />
    </div>
  );
}
