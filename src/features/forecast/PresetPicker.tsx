import { PRESETS, type Preset } from '@/stats/forecast';

const PRESET_TH: Record<Preset, string> = {
  Balanced: 'สมดุล',
  Hot: 'ร้อนแรง',
  Due: 'ค้างนาน',
  Calendar: 'ปฏิทิน',
};

interface PresetPickerProps {
  value: Preset;
  onChange: (v: Preset) => void;
}

export function PresetPicker({ value, onChange }: PresetPickerProps) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {PRESETS.map(o => (
        <button key={o} onClick={() => onChange(o)} className="mono" style={{
          padding: '7px 11px', borderRadius: 6, fontSize: 11,
          border: value === o ? '1px solid var(--gold)' : '1px solid var(--line-2)',
          color: value === o ? 'var(--gold)' : 'var(--ink-dim)',
          background: value === o ? 'rgba(217,170,90,0.06)' : 'transparent',
        }}>{PRESET_TH[o]}</button>
      ))}
    </div>
  );
}
