import { useState } from 'react';
import type { ReactNode } from 'react';
import { useDraws } from '../context/DrawsContext';
import { rampColor, fmt2 } from '../data/stats';
import type { ColorKind, FreqEntry } from '../data/types';
import { Card, SectionLabel, DotMatrix, Kpi, RankItem, Legend, Pill, PageHeader, Btn } from '../components';

interface MatrixCardProps {
  kind: ColorKind;
  title: string;
  tag: string;
  sub: string;
  freq: number[];
  max: number;
  total: number;
  accent: string;
  highlight?: number[];
  hot: FreqEntry[];
  cold?: FreqEntry[];
  extras?: ReactNode;
}

function MatrixCard({ kind, title, tag, sub, freq, max, total, accent, highlight, hot, cold, extras }: MatrixCardProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const detail = hovered != null
    ? { n: hovered, c: freq[hovered] }
    : (highlight ? { n: highlight[0], c: freq[highlight[0]] } : { n: null as number | null, c: null as number | null });

  return (
    <Card style={{ flex: 1, width: '100%' }}>
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: `radial-gradient(800px 200px at 80% -50px, ${kind === 'warm' ? 'rgba(217,170,90,0.10)' : 'rgba(110,150,220,0.10)'}, transparent 60%)`,
      }} />
      <SectionLabel tag={tag} title={title} sub={sub} accent={accent} />
      {extras}
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 28, alignItems: 'flex-start' }}>
        <DotMatrix freq={freq} max={max} kind={kind} highlight={highlight} hovered={hovered} setHovered={setHovered} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <div style={{
            border: '1px solid var(--line-2)', borderRadius: 10, padding: '14px 16px', background: 'var(--bg-2)',
            display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14, minHeight: 200,
          }}>
            <div style={{
              width: 54, height: 54, borderRadius: 8,
              background: detail.n != null ? rampColor(freq[detail.n] / max, kind) : 'var(--panel-2)',
              display: 'grid', placeItems: 'center', border: '1px solid var(--line-2)',
            }}>
              <span className="mono" style={{ fontSize: 20, fontWeight: 600, color: detail.n != null && freq[detail.n] / max > 0.55 ? '#1a140a' : '#fff' }}>
                {detail.n != null ? fmt2(detail.n) : '--'}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--ink-mute)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                {hovered == null && highlight ? 'Latest draw · 2-digit back' : 'Number detail'}
              </div>
              <div className="mono" style={{ fontSize: 14, color: 'var(--ink)' }}>
                {detail.n != null && detail.c != null
                  ? `${detail.c} hit${detail.c === 1 ? '' : 's'} · ${(detail.c / total * 100).toFixed(2)}% of draws`
                  : 'hover any cell'}
              </div>
              <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>
                {detail.n != null && detail.c != null
                  ? `expected ≈ ${(total / 100).toFixed(2)} · Δ ${(detail.c - total / 100 >= 0 ? '+' : '')}${(detail.c - total / 100).toFixed(2)}`
                  : `total draws sampled: ${total}`}
              </div>
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase' }}>Top hits</span>
              <Legend kind={kind} minLabel="0" maxLabel={`${max}`} />
            </div>
            <div>
              {hot.map((it, i) => <RankItem key={it.n} rank={i + 1} n={it.n} c={it.c} max={max} kind={kind} />)}
            </div>
          </div>
          {cold && (
            <div>
              <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>Cold tail</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {cold.map(it => <Pill key={it.n} dashed>{fmt2(it.n)} · {it.c}</Pill>)}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

function AllTimeExtras({ allTimeTop, allTimeBot, totalDraws, oldestDate }: {
  allTimeTop: FreqEntry[]; allTimeBot: FreqEntry[]; totalDraws: number; oldestDate: string;
}) {
  const expected = totalDraws / 100;
  const hot = allTimeTop[0];
  const cold = allTimeBot[0];
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <Kpi label="Total draws" value={totalDraws.toLocaleString()} sub={`since ${oldestDate}`} mono />
      <Kpi label="Hottest" value={fmt2(hot.n)} sub={`${hot.c} hits · ${(hot.c / expected).toFixed(2)}×`} mono />
      <Kpi label="Coldest" value={fmt2(cold.n)} sub={`${cold.c} hits · ${(cold.c / expected).toFixed(2)}×`} mono />
      <Kpi label="Expected" value={expected.toFixed(1)} sub="hits per number" mono />
    </div>
  );
}

function TodayExtras({ latest }: { latest: import('../data/types').Draw }) {
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <Kpi label="Last 2-digit back" value={latest.back2 || '--'} sub="just drawn" mono />
      <Kpi label="3-digit front" value={latest.f3.length ? latest.f3.join(' · ') : '—'} sub="latest draw" mono />
      <Kpi label="3-digit back" value={latest.b3.length ? latest.b3.slice(0, 2).join(' · ') : '—'} sub="latest draw" mono />
      <Kpi label="First prize" value={latest.first || '--'} sub="6-digit · grand" mono />
    </div>
  );
}

export function OverviewTab() {
  const { draws, allTimeFreq, allTimeMax, allTimeTop, allTimeBot, todayFreq, todayMax, todayTop, todayTotal, totalDraws, todayDate } = useDraws();
  const latest = draws[0];
  const oldest = draws[draws.length - 1];
  const latestBack2 = parseInt(latest?.back2 ?? '0', 10);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} data-screen-label="Overview">
      <PageHeader
        eyebrow="Overview / Dot matrix · 10×10"
        title="2-digit number frequency"
        sub="Each cell is a number 00–99. Brighter = more frequent. Compare the long-run distribution against the most recent draw."
        controls={<>
          <Btn>last {Math.round((latest.y - oldest.y) + 1)} yrs ▾</Btn>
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
