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
  const PERIOD_TH: Record<string, string> = { 'All-time': 'ตลอดกาล', 'Last 10y': '10 ปีล่าสุด', 'Last 5y': '5 ปีล่าสุด', 'Last 1y': '1 ปีล่าสุด' };
  const sectionATag = `ส่วน ก · ${PERIOD_TH[period] ?? period}`;
  const sectionATitle = `สถิติ${PERIOD_TH[period] ?? period}`;
  const exportFilename = `lottery-${period.toLowerCase().replace(/\s+/g, '-')}.csv`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} data-screen-label="Overview">
      <PageHeader
        eyebrow="ภาพรวม / ตารางจุด · 10×10"
        title="ความถี่เลข 2 หลัก"
        sub="แต่ละช่องคือเลข 00–99 สว่างกว่า = ออกบ่อยกว่า เปรียบเทียบการกระจายระยะยาวกับงวดล่าสุด"
        controls={<>
          <YearFilter value={period} onChange={setPeriod} />
          <Btn variant="primary" onClick={() => downloadText(drawsToCsv(filtered), exportFilename)}>ส่งออก ▢</Btn>
        </>}
      />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'stretch' }}>
        <div data-screen-label="All-time stat" style={{ display: 'flex' }}>
          <MatrixCard
            kind="warm" tag={sectionATag} title={sectionATitle}
            sub={`ความถี่เลขท้าย 2 หลักจาก ${filteredTotal.toLocaleString()} งวด`}
            freq={filteredFreq} max={filteredMax} total={filteredTotal}
            accent="var(--gold)" highlight={[latestBack2]} hot={filteredTop} cold={filteredBot}
            extras={<AllTimeExtras allTimeTop={filteredTop} allTimeBot={filteredBot} totalDraws={filteredTotal} oldestDate={oldest?.date ?? ''} />}
          />
        </div>
        <div data-screen-label="Current date stat" style={{ display: 'flex' }}>
          <MatrixCard
            kind="cool" tag={`ส่วน ข · ${todayDate}`} title="สถิติวันนี้"
            sub={`ความถี่ในวันนี้ของปฏิทินตลอด ${todayTotal} ปี โดยเน้นเลขที่ออกล่าสุด`}
            freq={todayFreq} max={todayMax} total={todayTotal}
            accent="var(--cool)" highlight={[latestBack2]} hot={todayTop}
            extras={<TodayExtras latest={latest} />}
          />
        </div>
      </div>
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>ผลการอ่าน</div>
          <div style={{ fontSize: 13, color: 'var(--ink-dim)', maxWidth: 980 }}>
            เลขท้าย 2 หลักล่าสุด <span className="mono" style={{ color: 'var(--ink)' }}>{latest?.back2}</span> ออก <span className="mono" style={{ color: 'var(--ink)' }}>{filteredFreq[latestBack2]}</span> ครั้งในช่วงนี้ (คาด ≈ {(filteredTotal / 100).toFixed(1)}) และ <span className="mono" style={{ color: 'var(--ink)' }}>{todayFreq[latestBack2]}</span> จาก {todayTotal} ครั้งในวันนี้ของปฏิทิน
          </div>
        </div>
      </Card>
    </div>
  );
}
