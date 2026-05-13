import { rampColor } from '@/domain/color';
import { fmt2 } from '@/domain/format';

interface NumberPickerProps {
  selected: number;
  onSelect: (n: number) => void;
  back2Freq: number[];
  back2Max: number;
  pinned?: ReadonlySet<number>;
}

export function NumberPicker({ selected, onSelect, back2Freq, back2Max, pinned }: NumberPickerProps) {
  return (
    <div>
      <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 8 }}>
        Pick a number
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10,1fr)', gap: 3 }}>
        {Array.from({ length: 100 }, (_, n) => {
          const t = back2Max > 0 ? back2Freq[n] / back2Max : 0;
          const isSel = n === selected;
          const isPin = pinned?.has(n) ?? false;
          return (
            <button key={n} onClick={() => onSelect(n)} className="mono" style={{
              position: 'relative',
              padding: '7px 0', borderRadius: 5,
              background: isSel ? 'var(--gold)' : rampColor(t, 'warm'),
              color: isSel ? '#1a140a' : (t > 0.55 ? '#1a140a' : '#fff'),
              border: isSel ? '1px solid var(--gold)' : '1px solid rgba(255,255,255,0.04)',
              fontSize: 11, fontWeight: isSel ? 700 : 500, cursor: 'pointer',
            }}>
              {fmt2(n)}
              {isPin && (
                <span style={{
                  position: 'absolute', top: 1, right: 3,
                  fontSize: 8, lineHeight: 1, color: isSel || t > 0.55 ? '#1a140a' : 'var(--gold)',
                }}>★</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
