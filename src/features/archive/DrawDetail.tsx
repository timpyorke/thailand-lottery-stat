import { useEffect } from 'react';
import { monthLabel } from '@/domain/format';
import type { Draw } from '@/domain/types';

interface DrawDetailProps {
  draw: Draw | null;
  onClose: () => void;
}

export function DrawDetail({ draw, onClose }: DrawDetailProps) {
  useEffect(() => {
    if (!draw) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [draw, onClose]);

  if (!draw) return null;

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 50,
      background: 'rgba(8, 6, 4, 0.78)', backdropFilter: 'blur(4px)',
      display: 'grid', placeItems: 'center', padding: 24,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--panel)', border: '1px solid var(--line-2)', borderRadius: 12,
        padding: 24, minWidth: 480, maxWidth: 640, color: 'var(--ink)',
        boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase' }}>Draw detail</span>
            <span style={{ fontSize: 18, fontWeight: 600 }}>{draw.date}</span>
            <span className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>{monthLabel(draw.m)} {draw.d}, {draw.y}</span>
          </div>
          <button onClick={onClose} className="mono" style={{
            padding: '6px 10px', borderRadius: 6, border: '1px solid var(--line-2)',
            background: 'transparent', color: 'var(--ink-dim)', fontSize: 13, cursor: 'pointer',
          }}>✕</button>
        </div>

        <div style={{ marginBottom: 18 }}>
          <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 8 }}>First prize · 6-digit</div>
          {draw.first ? (
            <div style={{ display: 'flex', gap: 6 }}>
              {draw.first.split('').map((ch, i) => (
                <span key={i} style={{
                  width: 44, height: 56, display: 'grid', placeItems: 'center',
                  borderRadius: 7, background: 'var(--panel-2)', border: '1px solid var(--line-2)',
                  fontWeight: 600, fontSize: 24, color: 'var(--ink)',
                }}>{ch}</span>
              ))}
            </div>
          ) : (
            <div className="mono" style={{ fontSize: 12, color: 'var(--ink-mute)' }}>not recorded for this era</div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 14 }}>
          <Detail label="3-digit front" values={draw.f3} accent="var(--cool)" />
          <Detail label="3-digit back" values={draw.b3} accent="var(--cool)" />
          <Detail label="2-digit back" values={[draw.back2]} accent="var(--gold)" />
        </div>
      </div>
    </div>
  );
}

function Detail({ label, values, accent }: { label: string; values: string[]; accent: string }) {
  return (
    <div>
      <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 8 }}>{label}</div>
      {values.length === 0 ? (
        <span className="mono" style={{ fontSize: 12, color: 'var(--ink-mute)' }}>—</span>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {values.map((v, i) => (
            <span key={i} className="mono" style={{
              padding: '8px 10px', borderRadius: 6,
              border: `1px solid ${accent}`, color: accent, fontSize: 13, fontWeight: 600,
            }}>{v}</span>
          ))}
        </div>
      )}
    </div>
  );
}
