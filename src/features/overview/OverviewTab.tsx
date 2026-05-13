import { useMemo, useState } from 'react';
import { useDraws } from '@/context/DrawsContext';
import { back2Num } from '@/domain/format';
import { TOP_N, type YearPeriod } from '@/domain/constants';
import { back2Freq, topN, botN } from '@/stats/derive';
import { filterByYearPeriod } from '@/stats/yearFilter';
import { drawsToCsv, downloadText } from '@/lib/exportCsv';
import { Btn, Card, PageHeader, YearFilter } from '@/ui';
import { MatrixCard } from './MatrixCard';
import { AllTimeExtras } from './AllTimeExtras';
import { TodayExtras } from './TodayExtras';

export function OverviewTab() {
  const {
    draws, todayFreq, todayMax, todayTop, todayTotal, todayDate,
  } = useDraws();

  const [period, setPeriod] = useState<YearPeriod>('All-time');

  const { filtered, filteredFreq, filteredMax, filteredTop, filteredBot, filteredTotal } = useMemo(() => {
    const filtered = filterByYearPeriod(draws, period);
    const f = back2Freq(filtered);
    return {
      filtered,
      filteredFreq: f,
      filteredMax: Math.max(...f, 1),
      filteredTop: topN(f, TOP_N),
      filteredBot: botN(f, TOP_N),
      filteredTotal: filtered.length,
    };
  }, [draws, period]);

  const latest = draws[0];
  const oldest = filtered[filtered.length - 1];
  const latestBack2 = latest ? back2Num(latest) ?? 0 : 0;
  const sectionATag = period === 'All-time' ? 'Section A · All-time' : `Section A · ${period}`;
  const sectionATitle = period === 'All-time' ? 'All-time stat' : `${period} stat`;
  const exportFilename = `lottery-${period.toLowerCase().replace(/\s+/g, '-')}.csv`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} data-screen-label="Overview">
      <PageHeader
        eyebrow="Overview / Dot matrix · 10×10"
        title="2-digit number frequency"
        sub="Each cell is a number 00–99. Brighter = more frequent. Compare the long-run distribution against the most recent draw."
        controls={<>
          <YearFilter value={period} onChange={setPeriod} />
          <Btn variant="primary" onClick={() => downloadText(drawsToCsv(filtered), exportFilename)}>Export ▢</Btn>
        </>}
      />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'stretch' }}>
        <div data-screen-label="All-time stat" style={{ display: 'flex' }}>
          <MatrixCard
            kind="warm" tag={sectionATag} title={sectionATitle}
            sub={`Frequency of each 2-digit back across ${filteredTotal.toLocaleString()} draws.`}
            freq={filteredFreq} max={filteredMax} total={filteredTotal}
            accent="var(--gold)" highlight={[latestBack2]} hot={filteredTop} cold={filteredBot}
            extras={<AllTimeExtras allTimeTop={filteredTop} allTimeBot={filteredBot} totalDraws={filteredTotal} oldestDate={oldest?.date ?? ''} />}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>READING</div>
          <div style={{ fontSize: 13, color: 'var(--ink-dim)', maxWidth: 980 }}>
            Latest 2-digit back <span className="mono" style={{ color: 'var(--ink)' }}>{latest?.back2}</span> appeared <span className="mono" style={{ color: 'var(--ink)' }}>{filteredFreq[latestBack2]}</span> times in this window (expected ≈ {(filteredTotal / 100).toFixed(1)}), and <span className="mono" style={{ color: 'var(--ink)' }}>{todayFreq[latestBack2]}</span> of {todayTotal} times on this calendar date.
          </div>
        </div>
      </Card>
    </div>
  );
}
