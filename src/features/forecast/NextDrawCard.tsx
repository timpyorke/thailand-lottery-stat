import { useEffect, useState } from 'react';
import { daysUntil, nextDrawDate } from '@/stats/nextDrawDate';
import { fmt2, monthLabel } from '@/domain/format';

interface NextDrawCardProps {
  latestBack2: string | null;
}

function formatDraw(d: Date): string {
  return `${fmt2(d.getDate())} ${monthLabel(d.getMonth())} ${d.getFullYear()}`;
}

function relative(days: number): string {
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days < 0) return `${Math.abs(days)} days ago`;
  return `in ${days} days`;
}

export function NextDrawCard({ latestBack2 }: NextDrawCardProps) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  const target = nextDrawDate(now);
  const days = daysUntil(target, now);

  return (
    <div style={{
      border: '1px solid var(--line-2)', borderRadius: 10, padding: '16px 18px',
      background: 'var(--bg-2)', display: 'flex', flexDirection: 'column', gap: 6,
    }}>
      <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase' }}>Next draw</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 22, fontWeight: 600, color: 'var(--ink)' }}>{formatDraw(target)}</span>
        <span className="mono" style={{ fontSize: 12, color: 'var(--gold)' }}>{relative(days)}</span>
      </div>
      {latestBack2 != null && (
        <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>
          Latest drew · <span style={{ color: 'var(--ink)' }}>{latestBack2}</span>
        </div>
      )}
    </div>
  );
}
