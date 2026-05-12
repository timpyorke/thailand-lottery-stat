import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useDraws } from '../context/DrawsContext';
import { fmt2, rampColor, MONTHS } from '../data/stats';
import type { Draw } from '../data/types';
import { drawsWhereBack2 } from '../db/queries';
import { Card, SectionLabel, Kpi, RankItem, Legend, Pill, PageHeader, Btn } from '../components';

interface NumberPickerProps {
  selected: number;
  setSelected: (n: number) => void;
  back2Freq: number[];
  back2Max: number;
}

function NumberPicker({ selected, setSelected, back2Freq, back2Max }: NumberPickerProps) {
  return (
    <div>
      <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 8 }}>
        Pick a number
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10,1fr)', gap: 3 }}>
        {Array.from({ length: 100 }, (_, n) => {
          const t = back2Freq[n] / back2Max;
          const isSel = n === selected;
          return (
            <button key={n} onClick={() => setSelected(n)} className="mono" style={{
              padding: '7px 0', borderRadius: 5,
              background: isSel ? 'var(--gold)' : rampColor(t, 'warm'),
              color: isSel ? '#1a140a' : (t > 0.55 ? '#1a140a' : '#fff'),
              border: isSel ? '1px solid var(--gold)' : '1px solid rgba(255,255,255,0.04)',
              fontSize: 11, fontWeight: isSel ? 700 : 500, cursor: 'pointer',
            }}>{fmt2(n)}</button>
          );
        })}
      </div>
    </div>
  );
}

// Seasonality grid: H1 = draws on/before 15th, H2 = draws on/after 16th.
// Cell = number of draws where back2 === n in that (half, month) bucket.
function MonthCalendarHeat({ n, draws }: { n: number; draws: Draw[] }) {
  const grid = useMemo(() => {
    const g: number[][] = [Array(12).fill(0), Array(12).fill(0)];
    for (const d of draws) {
      if (parseInt(d.back2, 10) !== n) continue;
      const half = d.d <= 15 ? 0 : 1;
      g[half][d.m]++;
    }
    return g;
  }, [n, draws]);
  const max = Math.max(1, ...grid.flat());
  return (
    <div>
      <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 8 }}>
        Seasonality · monthly halves (max {max})
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '40px repeat(12,1fr)', gap: 4, alignItems: 'center' }}>
        <div></div>
        {MONTHS.map(m => <div key={m} className="mono" style={{ fontSize: 9, color: 'var(--ink-mute)', textAlign: 'center' }}>{m.slice(0, 1)}</div>)}
        {[0, 1].map(half => (
          <div key={half} style={{ display: 'contents' }}>
            <div className="mono" style={{ fontSize: 9, color: 'var(--ink-mute)' }}>{half === 0 ? 'H1' : 'H2'}</div>
            {MONTHS.map((m, mi) => {
              const v = grid[half][mi];
              const t = v / max;
              return <div key={m + half} title={`${m} · ${half === 0 ? 'H1' : 'H2'} · ${v} hit${v === 1 ? '' : 's'}`} style={{ height: 18, borderRadius: 3, background: rampColor(t, 'warm') }} />;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function Sparkline({ data, labels }: { data: number[]; labels?: string[] }) {
  const w = 440, h = 80, pad = 8;
  const max = Math.max(...data, 1);
  if (data.length < 2) {
    return <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>insufficient data</div>;
  }
  const stepX = (w - pad * 2) / (data.length - 1);
  const pts = data.map((v, i) => [pad + i * stepX, h - pad - (v / max) * (h - pad * 2)] as [number, number]);
  const path = 'M' + pts.map(p => p.join(',')).join(' L');
  const area = path + ` L${w - pad},${h - pad} L${pad},${h - pad} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h}>
      <defs>
        <linearGradient id="spk" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.78 0.16 60)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="oklch(0.78 0.16 60)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#spk)" />
      <path d={path} fill="none" stroke="oklch(0.84 0.14 85)" strokeWidth="1.5" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="1.8" fill="oklch(0.84 0.14 85)">
          {labels && <title>{`${labels[i]} · ${data[i]} hit${data[i] === 1 ? '' : 's'}`}</title>}
        </circle>
      ))}
    </svg>
  );
}

function Timeline({ n, draws }: { n: number; draws: Draw[] }) {
  const slice = draws.slice(0, 60);
  return (
    <div>
      <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 8 }}>
        Last 60 draws · hits
      </div>
      <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        {slice.map((d, i) => {
          const hit = parseInt(d.back2, 10) === n;
          return <div key={i} title={`${d.date} · ${d.back2}`} style={{
            width: 18, height: 24, borderRadius: 3,
            background: hit ? 'var(--gold)' : 'var(--panel-2)',
            border: hit ? '1px solid var(--gold)' : '1px solid var(--line)',
            boxShadow: hit ? '0 0 8px rgba(217,170,90,0.6)' : 'none',
          }} />;
        })}
      </div>
    </div>
  );
}

interface NumberProfile {
  totalHits: number;
  hitsPerYear: number[];
  yearLabels: string[];
  lastSeenIdx: number;
  longestGap: number;
  cooccurrence: { n: number; c: number }[];
}

// Map date → index in the newest-first draws array. Built once per draws
// change and reused across selected-number changes.
function useDateIndex(draws: Draw[]): Map<string, number> {
  return useMemo(() => {
    const m = new Map<string, number>();
    for (let i = 0; i < draws.length; i++) m.set(draws[i].date, i);
    return m;
  }, [draws]);
}

function useNumberProfile(selected: number, draws: Draw[]): NumberProfile {
  const dateIndex = useDateIndex(draws);
  // Indexed lookup: only the rows where back2 === selected.
  const hitRows = useLiveQuery(() => drawsWhereBack2(selected), [selected]);

  return useMemo(() => {
    const hitIdx: number[] = [];
    if (hitRows) {
      for (const row of hitRows) {
        const i = dateIndex.get(row.date);
        if (i !== undefined) hitIdx.push(i);
      }
      hitIdx.sort((a, b) => a - b);
    }
    const totalHits = hitIdx.length;
    const lastSeenIdx = hitIdx.length > 0 ? hitIdx[0] : -1;

    // Longest gap = max distance between consecutive hits (in draws, not days).
    // Also count gap from start (most recent) and to end (oldest) so a number
    // that hasn't appeared lately still gets a meaningful gap.
    let longestGap = 0;
    if (hitIdx.length > 0) {
      longestGap = hitIdx[0]; // draws since last hit
      for (let i = 1; i < hitIdx.length; i++) {
        const gap = hitIdx[i] - hitIdx[i - 1];
        if (gap > longestGap) longestGap = gap;
      }
      const tailGap = draws.length - 1 - hitIdx[hitIdx.length - 1];
      if (tailGap > longestGap) longestGap = tailGap;
    } else {
      longestGap = draws.length;
    }

    // Per-year hits: bucket every draw's year (calendar) and count hits.
    // Years present in data, oldest → newest.
    const yearSet = new Set<number>();
    for (const d of draws) yearSet.add(d.y);
    const years = [...yearSet].sort((a, b) => a - b);
    const hitsPerYearMap = new Map<number, number>();
    for (const y of years) hitsPerYearMap.set(y, 0);
    for (const idx of hitIdx) {
      const y = draws[idx].y;
      hitsPerYearMap.set(y, (hitsPerYearMap.get(y) ?? 0) + 1);
    }
    const hitsPerYear = years.map(y => hitsPerYearMap.get(y) ?? 0);
    const yearLabels = years.map(String);

    // Co-occurrence: 2-digit values that appeared on the draws immediately
    // before/after each hit. Excludes the selected number itself.
    const co = new Array(100).fill(0) as number[];
    for (const i of hitIdx) {
      for (const j of [i - 1, i + 1]) {
        if (j < 0 || j >= draws.length) continue;
        const v = parseInt(draws[j].back2, 10);
        if (Number.isFinite(v) && v !== selected) co[v]++;
      }
    }
    const cooccurrence = co
      .map((c, n) => ({ n, c }))
      .filter(x => x.c > 0)
      .sort((a, b) => b.c - a.c)
      .slice(0, 6);

    return { totalHits, hitsPerYear, yearLabels, lastSeenIdx, longestGap, cooccurrence };
  }, [selected, draws, hitRows, dateIndex]);
}

export function NumbersTab() {
  const [selected, setSelected] = useState(27);
  const { draws, back2Freq, back2Max, totalDraws } = useDraws();
  const profile = useNumberProfile(selected, draws);

  const c = back2Freq[selected];
  const expected = totalDraws / 100;
  const dev = c - expected;
  const pct = (c / totalDraws * 100);
  const lastDate = profile.lastSeenIdx >= 0 ? draws[profile.lastSeenIdx].date : '—';
  const coMax = Math.max(1, ...profile.cooccurrence.map(x => x.c));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} data-screen-label="Numbers">
      <PageHeader
        eyebrow="Numbers / Single-number profile"
        title={<span>Profile of <span className="mono" style={{ color: 'var(--gold)' }}>{fmt2(selected)}</span></span>}
        sub="Click any cell on the left to inspect its full draw history, seasonality and co-occurrence."
        controls={<>
          <Btn>2-digit back ▾</Btn>
          <Btn>last {profile.yearLabels.length} yrs ▾</Btn>
          <Btn variant="primary">Pin number ⚲</Btn>
        </>}
      />
      <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }} label="Number picker">
          <SectionLabel tag="Picker" title="Heat picker" sub="Brighter = more all-time hits." accent="var(--gold)" />
          <NumberPicker selected={selected} setSelected={setSelected} back2Freq={back2Freq} back2Max={back2Max} />
          <div style={{ marginTop: 10 }}>
            <Legend kind="warm" minLabel="0" maxLabel={`${back2Max}`} />
          </div>
        </Card>
        <Card style={{ flex: 1 }} label="Number detail">
          <SectionLabel tag={`Detail · ${fmt2(selected)}`} title="All-time profile" accent="var(--gold)"
            right={<div style={{ display: 'flex', gap: 6 }}>
              <Btn>← prev</Btn><Btn>next →</Btn>
            </div>} />
          <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
            <div style={{
              width: 148, height: 148, borderRadius: 14,
              background: 'linear-gradient(155deg, oklch(0.74 0.14 70), oklch(0.55 0.13 50))',
              display: 'grid', placeItems: 'center', border: '1px solid var(--gold)',
              boxShadow: '0 12px 40px rgba(217,170,90,0.18)',
            }}>
              <span className="mono" style={{ fontSize: 78, fontWeight: 600, letterSpacing: '-0.04em', color: '#1a140a' }}>{fmt2(selected)}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10, flex: 1 }}>
              <Kpi label="Total hits" value={c} sub={`${pct.toFixed(2)}% of draws`} mono />
              <Kpi label="vs expected" value={`${dev >= 0 ? '+' : ''}${dev.toFixed(1)}`} sub={`E = ${expected.toFixed(2)}`} trend={dev / expected * 100} mono />
              <Kpi label="Last seen" value={lastDate.split(' ').slice(0, 2).join(' ')} sub={profile.lastSeenIdx >= 0 ? `${profile.lastSeenIdx} draw${profile.lastSeenIdx === 1 ? '' : 's'} ago` : 'never recorded'} mono />
              <Kpi label="Longest gap" value={profile.longestGap} sub="draws between hits" mono />
            </div>
          </div>
          <div style={{ marginTop: 6 }}>
            <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>Hits per year · {profile.yearLabels[0]}–{profile.yearLabels[profile.yearLabels.length - 1]}</div>
            <Sparkline data={profile.hitsPerYear} labels={profile.yearLabels} />
          </div>
        </Card>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }} label="Number timeline">
          <SectionLabel tag="Timeline" title="Recent draws" accent="var(--gold)" />
          <Timeline n={selected} draws={draws} />
          <div style={{ marginTop: 14 }}><MonthCalendarHeat n={selected} draws={draws} /></div>
        </Card>
        <Card style={{ flex: 1 }} label="Co-occurrence">
          <SectionLabel tag="Co-occurrence" title="Neighbour draws" sub="2-digit values that landed on the draw immediately before or after a hit." accent="var(--gold)" />
          <div>
            {profile.cooccurrence.length === 0
              ? <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>no neighbours — number never hit</div>
              : profile.cooccurrence.map((it, i) => <RankItem key={it.n} rank={i + 1} n={it.n} c={it.c} max={coMax} kind="warm" suffix="×" />)
            }
          </div>
          <div style={{ marginTop: 8 }}>
            <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>Tags</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <Pill>tens digit · {Math.floor(selected / 10)}</Pill>
              <Pill>units digit · {selected % 10}</Pill>
              <Pill>{selected % 2 === 0 ? 'even' : 'odd'}</Pill>
              <Pill>digit-sum · {Math.floor(selected / 10) + selected % 10}</Pill>
              <Pill>{Math.floor(selected / 10) === selected % 10 ? 'twin' : 'non-twin'}</Pill>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
