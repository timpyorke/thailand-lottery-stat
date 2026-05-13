import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useDraws } from '@/context/DrawsContext';
import { fmt2, back2Num } from '@/domain/format';
import { sameCalendarDate } from '@/db/queries';
import { buildForecast, type Preset } from '@/stats/forecast';
import { nextDrawDate } from '@/stats/nextDrawDate';
import { Card, DotMatrix, Kpi, Legend, PageHeader, Pill, SectionLabel } from '@/ui';
import { NextDrawCard } from './NextDrawCard';
import { PresetPicker } from './PresetPicker';
import { SignalBreakdown, SignalLegend } from './SignalBreakdown';

export function ForecastTab() {
  const { draws } = useDraws();
  const [preset, setPreset] = useState<Preset>('Balanced');
  const [hovered, setHovered] = useState<number | null>(null);

  const target = useMemo(() => nextDrawDate(new Date()), []);
  const targetM = target.getMonth();
  const targetD = target.getDate();

  const calendarRows = useLiveQuery(() => sameCalendarDate(targetM, targetD), [targetM, targetD]);

  const calendarFreq = useMemo(() => {
    const f = new Array<number>(100).fill(0);
    if (!calendarRows) return f;
    for (const d of calendarRows) {
      const n = back2Num(d);
      if (n !== null) f[n]++;
    }
    return f;
  }, [calendarRows]);

  const forecast = useMemo(() => buildForecast(draws, calendarFreq, preset), [draws, calendarFreq, preset]);

  const compositeScaled = useMemo(() => forecast.composite.map(v => Math.round(v * 100)), [forecast.composite]);
  const compositeMax = Math.max(1, ...compositeScaled);
  const latest = draws[0];
  const latestBack2 = latest ? back2Num(latest) : null;
  const topPick = forecast.top[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} data-screen-label="Forecast">
      <PageHeader
        eyebrow="Forecast / Signal composite"
        title="Next-draw candidates"
        sub="Ranks 00–99 by a weighted blend of frequency, momentum, gap pressure, calendar affinity and co-occurrence with the latest hit. Backward-looking signals — the lottery itself is random."
        controls={<PresetPicker value={preset} onChange={setPreset} />}
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <NextDrawCard latestBack2={latest?.back2 ?? null} />
        <div style={{ display: 'flex', gap: 10 }}>
          <Kpi label="Top pick" value={topPick ? fmt2(topPick.n) : '—'} sub={topPick ? `score ${topPick.score.toFixed(3)}` : ''} mono />
          <Kpi label="Preset" value={preset} sub="weighted blend" mono />
          <Kpi label="Calendar matches" value={calendarRows?.length ?? 0} sub={`on ${fmt2(targetD)} ${target.toLocaleString('en', { month: 'short' })} across history`} mono />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card label="Forecast matrix">
          <SectionLabel
            tag={`Composite · ${preset}`}
            title="00–99 score heat"
            sub="Brighter = stronger signal blend. Latest draw highlighted."
            accent="var(--gold)"
          />
          <DotMatrix
            freq={compositeScaled}
            max={compositeMax}
            kind="warm"
            highlight={latestBack2 != null ? [latestBack2] : []}
            hovered={hovered}
            setHovered={setHovered}
            cell={32}
            gap={3}
          />
          <div style={{ marginTop: 10 }}>
            <Legend kind="warm" minLabel="low" maxLabel="high" />
          </div>
        </Card>
        <Card style={{ flex: 1 }} label="Top candidates">
          <SectionLabel
            tag={`Top ${forecast.top.length}`}
            title="Highest composite scores"
            sub="Coloured bars decompose the score into its weighted signal contributions."
            accent="var(--gold)"
            right={<SignalLegend />}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {forecast.top.map((row, i) => (
              <div key={row.n} style={{
                display: 'grid', gridTemplateColumns: '28px 56px 60px 1fr', gap: 12, alignItems: 'center',
              }}>
                <span className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>#{i + 1}</span>
                <span className="mono" style={{
                  fontSize: 18, fontWeight: 600,
                  color: row.n === latestBack2 ? 'var(--gold)' : 'var(--ink)',
                }}>{fmt2(row.n)}</span>
                <span className="mono" style={{ fontSize: 12, color: 'var(--ink-dim)' }}>{row.score.toFixed(3)}</span>
                <SignalBreakdown parts={row.parts} total={topPick?.score ?? row.score} />
              </div>
            ))}
            {forecast.top.length === 0 && (
              <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>no draws available yet</div>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <Pill dashed>heuristic</Pill>
          <div style={{ fontSize: 12, color: 'var(--ink-dim)', fontStyle: 'italic', maxWidth: 980 }}>
            Past draws don't influence future ones — every draw is independent. This view ranks historical signal strength so you can see *which* patterns are loudest under each preset, nothing more.
          </div>
        </div>
      </Card>
    </div>
  );
}
