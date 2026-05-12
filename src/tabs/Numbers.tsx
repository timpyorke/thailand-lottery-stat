import { useState } from 'react';
import { useDraws } from '../context/DrawsContext';
import { mulberry32, fmt2, rampColor, MONTHS } from '../data/stats';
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

function MonthCalendarHeat({ n }: { n: number }) {
  const r = mulberry32(n * 9173 + 13);
  return (
    <div>
      <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 8 }}>
        Seasonality (24 yrs · monthly)
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '40px repeat(12,1fr)', gap: 4, alignItems: 'center' }}>
        <div></div>
        {MONTHS.map(m => <div key={m} className="mono" style={{ fontSize: 9, color: 'var(--ink-mute)', textAlign: 'center' }}>{m.slice(0, 1)}</div>)}
        {[1, 2].map(half => (
          <div key={half} style={{ display: 'contents' }}>
            <div className="mono" style={{ fontSize: 9, color: 'var(--ink-mute)' }}>{half === 1 ? 'H1' : 'H2'}</div>
            {MONTHS.map(m => {
              const t = Math.min(1, Math.max(0, r() * 1.2 - 0.1));
              return <div key={m + half} title={`${m} · ${(t * 5).toFixed(0)} hits`} style={{ height: 18, borderRadius: 3, background: rampColor(t, 'warm') }} />;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function Sparkline({ data }: { data: number[] }) {
  const w = 440, h = 80, pad = 8;
  const max = Math.max(...data, 1);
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
      {pts.map((p, i) => i % 6 === 0 ? <circle key={i} cx={p[0]} cy={p[1]} r="1.6" fill="oklch(0.84 0.14 85)" /> : null)}
    </svg>
  );
}

function Timeline({ n, draws }: { n: number; draws: { date: string; back2: string }[] }) {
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

export function NumbersTab() {
  const [selected, setSelected] = useState(27);
  const { draws, back2Freq, back2Max, totalDraws } = useDraws();

  const c = back2Freq[selected];
  const expected = totalDraws / 100;
  const dev = c - expected;
  const pct = (c / totalDraws * 100);
  const last = draws.findIndex(d => parseInt(d.back2, 10) === selected);
  const lastDate = last >= 0 ? draws[last].date : '—';

  const r = mulberry32(selected * 7919 + 1);
  const trend = Array.from({ length: 48 }, () => Math.floor(r() * 6));

  const r2 = mulberry32(selected * 131 + 9);
  const co = Array.from({ length: 6 }, () => {
    const m = Math.floor(r2() * 100);
    return { n: m, c: Math.floor(r2() * 9) + 2 };
  }).sort((a, b) => b.c - a.c);
  const coMax = Math.max(...co.map(x => x.c));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} data-screen-label="Numbers">
      <PageHeader
        eyebrow="Numbers / Single-number profile"
        title={<span>Profile of <span className="mono" style={{ color: 'var(--gold)' }}>{fmt2(selected)}</span></span>}
        sub="Click any cell on the left to inspect its full draw history, seasonality and co-occurrence."
        controls={<>
          <Btn>2-digit back ▾</Btn>
          <Btn>last 24 yrs ▾</Btn>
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
              <Kpi label="Last seen" value={lastDate.split(' ').slice(0, 2).join(' ')} sub={`${last + 1} draws ago`} mono />
              <Kpi label="Longest gap" value="38" sub="draws between hits" mono />
            </div>
          </div>
          <div style={{ marginTop: 6 }}>
            <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>Hits per month · 48 month rolling</div>
            <Sparkline data={trend} />
          </div>
        </Card>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }} label="Number timeline">
          <SectionLabel tag="Timeline" title="Recent draws" accent="var(--gold)" />
          <Timeline n={selected} draws={draws} />
          <div style={{ marginTop: 14 }}><MonthCalendarHeat n={selected} /></div>
        </Card>
        <Card style={{ flex: 1 }} label="Co-occurrence">
          <SectionLabel tag="Co-occurrence" title="Often appears with" sub="Numbers that hit on the same draw or adjacent draws." accent="var(--gold)" />
          <div>{co.map((it, i) => <RankItem key={i} rank={i + 1} n={it.n} c={it.c} max={coMax} kind="warm" suffix="×" />)}</div>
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
