import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { TabId } from '@/domain/types';

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'ภาพรวม' },
  { id: 'forecast', label: 'พยากรณ์' },
  { id: 'numbers',  label: 'ตัวเลข'  },
  { id: 'patterns', label: 'รูปแบบ' },
  { id: 'compare',  label: 'เปรียบเทียบ'  },
  { id: 'archive',  label: 'คลังข้อมูล'  },
];

interface TopBarProps {
  tab: TabId;
  setTab: Dispatch<SetStateAction<TabId>>;
  todayDate: string;
}

function formatClock(d: Date): string {
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

function useClock(): string {
  const [now, setNow] = useState(() => formatClock(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setNow(formatClock(new Date())), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export function TopBar({ tab, setTab, todayDate }: TopBarProps) {
  const clock = useClock();
  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 28px', borderBottom: '1px solid var(--line)',
      background: 'linear-gradient(180deg,rgba(255,255,255,0.02),transparent)',
      position: 'sticky', top: 0, zIndex: 5, backdropFilter: 'blur(8px)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 7, background: 'linear-gradient(135deg,var(--gold),var(--hot))',
          display: 'grid', placeItems: 'center', color: '#1a140a', fontWeight: 700, fontSize: 13, letterSpacing: '0.02em',
        }}>STA</div>
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
          <span style={{ fontWeight: 600, fontSize: 15, letterSpacing: '-0.01em' }}>สถิติสลากกินแบ่ง</span>
          <span className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>ไทย · ตารางเลข 2 หลัก</span>
        </div>
        <nav style={{ display: 'flex', gap: 4, marginLeft: 24 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: '7px 12px', borderRadius: 7, fontSize: 13,
              color: tab === t.id ? 'var(--ink)' : 'var(--ink-dim)',
              background: tab === t.id ? 'var(--panel-2)' : 'transparent',
              border: tab === t.id ? '1px solid var(--line-2)' : '1px solid transparent',
            }}>{t.label}</button>
          ))}
        </nav>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div className="mono" style={{
          padding: '6px 10px', borderRadius: 6, border: '1px solid var(--line-2)',
          fontSize: 11, color: 'var(--ink-dim)', display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: 99, background: 'var(--pos)', boxShadow: '0 0 8px var(--pos)' }} />
          live · {todayDate} · {clock}
        </div>
      </div>
    </header>
  );
}
