import { useState, useMemo } from 'react';
import { useDraws } from '@/context/DrawsContext';
import { back2Num } from '@/domain/format';
import type { Draw } from '@/domain/types';
import { drawsToCsv, downloadText } from '@/lib/exportCsv';
import { Btn, Card, PageHeader, SectionLabel } from '@/ui';
import { DrawDetail } from './DrawDetail';

const PER = 14;

export function ArchiveTab() {
  const { draws } = useDraws();
  const [query, setQuery] = useState('');
  const [year, setYear] = useState<number | 'All'>('All');
  const [page, setPage] = useState(0);
  const [openDraw, setOpenDraw] = useState<Draw | null>(null);

  const yearStats = useMemo(() => {
    const m = new Map<number, number>();
    draws.forEach(d => { m.set(d.y, (m.get(d.y) ?? 0) + 1); });
    return [...m.entries()].sort((a, b) => b[0] - a[0]).slice(0, 12);
  }, [draws]);

  const filtered = useMemo(() => {
    return draws.filter(d => {
      if (year !== 'All' && d.y !== year) return false;
      if (query) {
        const q = query.trim();
        if (!d.first.includes(q) && !d.back2.includes(q) &&
            !d.f3.some(x => x.includes(q)) && !d.b3.some(x => x.includes(q)) &&
            !d.date.toLowerCase().includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [draws, query, year]);

  const pageRows = filtered.slice(page * PER, page * PER + PER);
  const pageCount = Math.ceil(filtered.length / PER);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} data-screen-label="Archive">
      <PageHeader
        eyebrow="Archive / Draw history"
        title="Every draw, searchable"
        sub="Search by any of the prize numbers or by date. Use year chips to scope quickly."
        controls={<>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', border: '1px solid var(--line-2)', borderRadius: 7, background: 'var(--bg-2)' }}>
            <span className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>⌕</span>
            <input value={query} onChange={e => { setQuery(e.target.value); setPage(0); }} placeholder="search number or date..." className="mono"
              style={{ background: 'none', border: 0, outline: 'none', color: 'var(--ink)', fontSize: 12, minWidth: 220 }} />
          </div>
          <Btn variant="primary" onClick={() => downloadText(drawsToCsv(filtered), `lottery-archive-${year === 'All' ? 'all' : year}.csv`)}>Export CSV ▢</Btn>
        </>}
      />
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }} label="Year filter">
          <SectionLabel tag="Filter" title="Year" accent="var(--gold)" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <button onClick={() => { setYear('All'); setPage(0); }} className="mono" style={{
              textAlign: 'left', padding: '8px 10px', borderRadius: 6,
              border: year === 'All' ? '1px solid var(--gold)' : '1px solid var(--line-2)',
              background: year === 'All' ? 'rgba(217,170,90,0.06)' : 'transparent',
              color: year === 'All' ? 'var(--gold)' : 'var(--ink-dim)',
              fontSize: 12, display: 'flex', justifyContent: 'space-between',
            }}>
              <span>All years</span>
              <span style={{ color: 'var(--ink-mute)' }}>{draws.length}</span>
            </button>
            {yearStats.map(([y, c]) => (
              <button key={y} onClick={() => { setYear(y); setPage(0); }} className="mono" style={{
                textAlign: 'left', padding: '8px 10px', borderRadius: 6,
                border: year === y ? '1px solid var(--gold)' : '1px solid var(--line-2)',
                background: year === y ? 'rgba(217,170,90,0.06)' : 'transparent',
                color: year === y ? 'var(--gold)' : 'var(--ink-dim)',
                fontSize: 12, display: 'flex', justifyContent: 'space-between',
              }}>
                <span>{y}</span>
                <span style={{ color: 'var(--ink-mute)' }}>{c}</span>
              </button>
            ))}
          </div>
        </Card>
        <Card style={{ flex: 1 }} label="Draws table">
          <SectionLabel
            tag="Table"
            title={`${filtered.length.toLocaleString()} draws`}
            sub={query ? `filter: "${query}"` : 'sorted by date · most recent first'}
            accent="var(--gold)"
            right={<div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <Btn onClick={() => setPage(Math.max(0, page - 1))}>← prev</Btn>
              <span className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)', minWidth: 60, textAlign: 'center' }}>{page + 1} / {Math.max(1, pageCount)}</span>
              <Btn onClick={() => setPage(Math.min(pageCount - 1, page + 1))}>next →</Btn>
            </div>}
          />
          <div style={{ border: '1px solid var(--line-2)', borderRadius: 8, overflow: 'hidden' }}>
            <div style={{
              display: 'grid', gridTemplateColumns: '160px 1.4fr 1fr 1fr 1fr 90px',
              padding: '10px 14px', background: 'var(--panel-2)',
              fontSize: 10, color: 'var(--ink-mute)', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'JetBrains Mono',
            }}>
              <div>Date</div>
              <div>First prize · 6 digit</div>
              <div>3-digit front</div>
              <div>3-digit back</div>
              <div>2-digit back</div>
              <div style={{ textAlign: 'right' }}>Actions</div>
            </div>
            {pageRows.map((d, i) => (
              <div key={i} style={{
                display: 'grid', gridTemplateColumns: '160px 1.4fr 1fr 1fr 1fr 90px',
                padding: '12px 14px', borderTop: '1px solid var(--line)',
                fontFamily: 'JetBrains Mono', fontSize: 13, alignItems: 'center',
                background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.012)',
              }}>
                <div style={{ color: 'var(--ink-dim)', fontSize: 12 }}>{d.date}</div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {d.first.split('').map((ch, j) => (
                    <span key={j} style={{
                      width: 24, height: 30, display: 'grid', placeItems: 'center',
                      borderRadius: 4, background: 'var(--panel-2)', border: '1px solid var(--line-2)',
                      fontWeight: 600, color: 'var(--ink)', fontSize: 13,
                    }}>{ch}</span>
                  ))}
                </div>
                <div style={{ color: 'var(--ink-dim)' }}>{d.f3.join(' · ')}</div>
                <div style={{ color: 'var(--ink-dim)' }}>{d.b3.join(' · ')}</div>
                <div>
                  <span style={{
                    display: 'inline-grid', placeItems: 'center',
                    width: 36, height: 30, borderRadius: 5,
                    background: back2Num(d) === 21 ? 'var(--gold)' : 'var(--panel-2)',
                    border: back2Num(d) === 21 ? '1px solid var(--gold)' : '1px solid var(--line-2)',
                    color: back2Num(d) === 21 ? '#1a140a' : 'var(--ink)',
                    fontWeight: 600,
                  }}>{d.back2}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <button onClick={() => setOpenDraw(d)} className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)', padding: '4px 8px', borderRadius: 5, border: '1px solid var(--line-2)', background: 'transparent', cursor: 'pointer' }}>open ↗</button>
                </div>
              </div>
            ))}
            {pageRows.length === 0 && (
              <div style={{ padding: 30, textAlign: 'center', color: 'var(--ink-mute)', fontSize: 13, borderTop: '1px solid var(--line)' }}>No draws match this filter.</div>
            )}
          </div>
        </Card>
      </div>
      <DrawDetail draw={openDraw} onClose={() => setOpenDraw(null)} />
    </div>
  );
}
