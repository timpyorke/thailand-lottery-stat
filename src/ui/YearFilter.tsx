import { YEAR_PERIODS, type YearPeriod } from '@/domain/constants';

const YEAR_TH: Record<YearPeriod, string> = {
  'All-time': 'ตลอดกาล',
  'Last 10y': '10 ปีล่าสุด',
  'Last 5y': '5 ปีล่าสุด',
  'Last 1y': '1 ปีล่าสุด',
};

interface YearFilterProps {
  value: YearPeriod;
  onChange: (v: YearPeriod) => void;
  accent?: string;
}

export function YearFilter({ value, onChange, accent = 'var(--gold)' }: YearFilterProps) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {YEAR_PERIODS.map(o => (
        <button key={o} onClick={() => onChange(o)} className="mono" style={{
          padding: '7px 10px', borderRadius: 6, fontSize: 11,
          border: value === o ? `1px solid ${accent}` : '1px solid var(--line-2)',
          color: value === o ? accent : 'var(--ink-dim)',
          background: value === o ? 'rgba(217,170,90,0.06)' : 'transparent',
        }}>{YEAR_TH[o]}</button>
      ))}
    </div>
  );
}
