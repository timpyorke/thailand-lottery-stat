import { useState } from 'react';
import { useDraws } from '@/context/DrawsContext';
import { fmt2 } from '@/domain/format';
import { Btn, Card, Kpi, Legend, PageHeader, Pill, RankItem, SectionLabel } from '@/ui';
import { MonthCalendarHeat } from './MonthCalendarHeat';
import { NumberPicker } from './NumberPicker';
import { Sparkline } from './Sparkline';
import { Timeline } from './Timeline';
import { useNumberProfile } from './useNumberProfile';

const INITIAL_SELECTED = 27;

export function NumbersTab() {
  const [selected, setSelected] = useState(INITIAL_SELECTED);
  const { draws, back2Freq, back2Max, totalDraws } = useDraws();
  const profile = useNumberProfile(selected, draws);

  const hits = back2Freq[selected];
  const expected = totalDraws / 100;
  const dev = hits - expected;
  const pct = hits / totalDraws * 100;
  const lastDate = profile.lastSeenIdx >= 0 ? draws[profile.lastSeenIdx].date : '—';
  const coMax = Math.max(1, ...profile.cooccurrence.map(x => x.c));
  const yearSpan = profile.yearLabels.length > 0
    ? `${profile.yearLabels[0]}–${profile.yearLabels[profile.yearLabels.length - 1]}`
    : '';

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
          <NumberPicker selected={selected} onSelect={setSelected} back2Freq={back2Freq} back2Max={back2Max} />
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
              <Kpi label="Total hits" value={hits} sub={`${pct.toFixed(2)}% of draws`} mono />
              <Kpi label="vs expected" value={`${dev >= 0 ? '+' : ''}${dev.toFixed(1)}`} sub={`E = ${expected.toFixed(2)}`} trend={dev / expected * 100} mono />
              <Kpi label="Last seen" value={lastDate.split(' ').slice(0, 2).join(' ')} sub={profile.lastSeenIdx >= 0 ? `${profile.lastSeenIdx} draw${profile.lastSeenIdx === 1 ? '' : 's'} ago` : 'never recorded'} mono />
              <Kpi label="Longest gap" value={profile.longestGap} sub="draws between hits" mono />
            </div>
          </div>
          <div style={{ marginTop: 6 }}>
            <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>
              Hits per year · {yearSpan}
            </div>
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
