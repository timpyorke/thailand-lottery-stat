import { useDraws } from '@/context/DrawsContext';
import { back2Num } from '@/domain/format';
import { Btn, Card, PageHeader } from '@/ui';
import { MatrixCard } from './MatrixCard';
import { AllTimeExtras } from './AllTimeExtras';
import { TodayExtras } from './TodayExtras';

export function OverviewTab() {
  const {
    draws, allTimeFreq, allTimeMax, allTimeTop, allTimeBot,
    todayFreq, todayMax, todayTop, todayTotal, totalDraws, todayDate,
  } = useDraws();

  const latest = draws[0];
  const oldest = draws[draws.length - 1];
  const latestBack2 = latest ? back2Num(latest) ?? 0 : 0;
  const yearsCovered = latest && oldest ? latest.y - oldest.y + 1 : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} data-screen-label="Overview">
      <PageHeader
        eyebrow="Overview / Dot matrix · 10×10"
        title="2-digit number frequency"
        sub="Each cell is a number 00–99. Brighter = more frequent. Compare the long-run distribution against the most recent draw."
        controls={<>
          <Btn>last {yearsCovered} yrs ▾</Btn>
          <Btn>2-digit back ▾</Btn>
          <Btn variant="primary">Export ▢</Btn>
        </>}
      />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'stretch' }}>
        <div data-screen-label="All-time stat" style={{ display: 'flex' }}>
          <MatrixCard
            kind="warm" tag="Section A · All-time" title="All-time stat"
            sub="Frequency of each 2-digit back across every recorded draw."
            freq={allTimeFreq} max={allTimeMax} total={totalDraws}
            accent="var(--gold)" highlight={[latestBack2]} hot={allTimeTop} cold={allTimeBot}
            extras={<AllTimeExtras allTimeTop={allTimeTop} allTimeBot={allTimeBot} totalDraws={totalDraws} oldestDate={oldest?.date ?? ''} />}
          />
        </div>
        <div data-screen-label="Current date stat" style={{ display: 'flex' }}>
          <MatrixCard
            kind="cool" tag={`Section B · ${todayDate}`} title="Current date stat"
            sub={`Frequency on this calendar date across ${todayTotal} years, with the freshly drawn number highlighted.`}
            freq={todayFreq} max={todayMax} total={todayTotal}
            accent="var(--cool)" highlight={[latestBack2]} hot={todayTop}
            extras={<TodayExtras latest={latest} />}
          />
        </div>
      </div>
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>READING</div>
            <div style={{ fontSize: 13, color: 'var(--ink-dim)', maxWidth: 780 }}>
              Latest 2-digit back <span className="mono" style={{ color: 'var(--ink)' }}>{latest?.back2}</span> appeared <span className="mono" style={{ color: 'var(--ink)' }}>{allTimeFreq[latestBack2]}</span> times across the long-run grid (expected ≈ {(totalDraws / 100).toFixed(1)}), and <span className="mono" style={{ color: 'var(--ink)' }}>{todayFreq[latestBack2]}</span> of {todayTotal} times on this calendar date.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn>open notebook ↗</Btn>
            <Btn>share view ↗</Btn>
          </div>
        </div>
      </Card>
    </div>
  );
}
