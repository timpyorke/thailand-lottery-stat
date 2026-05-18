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
        eyebrow="พยากรณ์ / สัญญาณรวม"
        title="ตัวเลขที่น่าติดตามงวดหน้า"
        sub="จัดอันดับ 00–99 ด้วยค่าถ่วงน้ำหนักจากความถี่ โมเมนตัม ความกดดันช่องว่าง ความสัมพันธ์ปฏิทิน และการออกร่วมกับงวดล่าสุด — สัญญาณย้อนหลังเท่านั้น การจับรางวัลเป็นเรื่องสุ่ม"
        controls={<PresetPicker value={preset} onChange={setPreset} />}
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <NextDrawCard latestBack2={latest?.back2 ?? null} />
        <div style={{ display: 'flex', gap: 10 }}>
          <Kpi label="ตัวเลขเด่น" value={topPick ? fmt2(topPick.n) : '—'} sub={topPick ? `คะแนน ${topPick.score.toFixed(3)}` : ''} mono />
          <Kpi label="รูปแบบ" value={preset} sub="ค่าถ่วงน้ำหนัก" mono />
          <Kpi label="ตรงกับปฏิทิน" value={calendarRows?.length ?? 0} sub={`วันที่ ${fmt2(targetD)} ${target.toLocaleString('th', { month: 'short' })} ตลอดประวัติ`} mono />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card label="ตารางพยากรณ์">
          <SectionLabel
            tag={`รวม · ${preset}`}
            title="ความร้อนคะแนน 00–99"
            sub="สว่างกว่า = สัญญาณรวมแข็งแกร่งกว่า เน้นงวดล่าสุด"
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
            <Legend kind="warm" minLabel="ต่ำ" maxLabel="สูง" />
          </div>
        </Card>
        <Card style={{ flex: 1 }} label="ตัวเลขเด่น">
          <SectionLabel
            tag={`อันดับ ${forecast.top.length}`}
            title="คะแนนรวมสูงสุด"
            sub="แถบสีแสดงการแยกคะแนนตามน้ำหนักสัญญาณ"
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
              <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>ยังไม่มีข้อมูลงวด</div>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <Pill dashed>การประมาณค่า</Pill>
          <div style={{ fontSize: 12, color: 'var(--ink-dim)', fontStyle: 'italic', maxWidth: 980 }}>
            งวดที่ผ่านมาไม่มีผลต่องวดถัดไป — ทุกงวดเป็นอิสระ มุมมองนี้เพียงจัดอันดับความแข็งแกร่งของสัญญาณในอดีตเพื่อแสดงว่ารูปแบบใดดังที่สุดในแต่ละรูปแบบที่เลือก เท่านั้น
          </div>
        </div>
      </Card>
    </div>
  );
}
