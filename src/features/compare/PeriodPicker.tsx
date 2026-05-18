export const PERIOD_OPTIONS = ['All-time', 'Last 24 mo', 'Last 12 mo', 'Last 6 mo'] as const;
export type PeriodOption = typeof PERIOD_OPTIONS[number];

const PERIOD_TH: Record<PeriodOption, string> = {
  'All-time': 'ตลอดกาล',
  'Last 24 mo': '24 เดือนล่าสุด',
  'Last 12 mo': '12 เดือนล่าสุด',
  'Last 6 mo': '6 เดือนล่าสุด',
};

interface PeriodPickerProps {
  label: string;
  value: PeriodOption;
  onChange: (v: PeriodOption) => void;
  accent: string;
}

export function PeriodPicker({ label, value, onChange, accent }: PeriodPickerProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase' }}>{label}</div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {PERIOD_OPTIONS.map(o => (
          <button key={o} onClick={() => onChange(o)} className="mono" style={{
            padding: '7px 11px', borderRadius: 6, fontSize: 11,
            border: value === o ? `1px solid ${accent}` : '1px solid var(--line-2)',
            color: value === o ? accent : 'var(--ink-dim)',
            background: value === o ? 'rgba(217,170,90,0.06)' : 'transparent',
          }}>{PERIOD_TH[o]}</button>
        ))}
      </div>
    </div>
  );
}
