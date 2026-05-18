import { useMemo, useState } from 'react';
import { useDraws } from '@/context/DrawsContext';
import { fmt2 } from '@/domain/format';
import { type YearPeriod } from '@/domain/constants';
import { filterByYearPeriod } from '@/stats/yearFilter';
import { Btn, Card, Kpi, Legend, PageHeader, Pill, RankItem, SectionLabel, YearFilter } from '@/ui';
import { MonthCalendarHeat } from './MonthCalendarHeat';
import { NumberPicker } from './NumberPicker';
import { Sparkline } from './Sparkline';
import { Timeline } from './Timeline';
import { useNumberProfile } from './useNumberProfile';
import { usePinnedNumbers } from './usePinnedNumbers';

const INITIAL_SELECTED = 27;

export function NumbersTab() {
  const [selected, setSelected] = useState(INITIAL_SELECTED);
  const [period, setPeriod] = useState<YearPeriod>('All-time');
  const { draws, back2Freq, back2Max } = useDraws();
  const { pinned, toggle, isPinned } = usePinnedNumbers();

  const filtered = useMemo(() => filterByYearPeriod(draws, period), [draws, period]);
  const profile = useNumberProfile(selected, filtered);

  const hits = profile.totalHits;
  const totalDraws = filtered.length;
  const expected = totalDraws / 100;
  const dev = hits - expected;
  const pct = totalDraws > 0 ? hits / totalDraws * 100 : 0;
  const lastDate = profile.lastSeenIdx >= 0 ? filtered[profile.lastSeenIdx].date : '—';
  const coMax = Math.max(1, ...profile.cooccurrence.map(x => x.c));
  const yearSpan = profile.yearLabels.length > 0
    ? `${profile.yearLabels[0]}–${profile.yearLabels[profile.yearLabels.length - 1]}`
    : '';

  const selPinned = isPinned(selected);
  const prev = () => setSelected(s => (s + 99) % 100);
  const next = () => setSelected(s => (s + 1) % 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} data-screen-label="Numbers">
      <PageHeader
        eyebrow="ตัวเลข / โปรไฟล์เลขเดี่ยว"
        title={<span>โปรไฟล์เลข <span className="mono" style={{ color: 'var(--gold)' }}>{fmt2(selected)}</span></span>}
        sub="คลิกที่ช่องใดก็ได้เพื่อดูประวัติงวด ฤดูกาล และการออกร่วม"
        controls={<>
          <YearFilter value={period} onChange={setPeriod} />
          <Btn variant={selPinned ? 'base' : 'primary'} onClick={() => toggle(selected)}>
            {selPinned ? 'เลิกปักหมุด ⚲' : 'ปักหมุดเลข ⚲'}
          </Btn>
        </>}
      />
      <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }} label="Number picker">
          <SectionLabel tag="ตัวเลือก" title="ตัวเลือกความร้อน" sub="สว่างกว่า = ออกบ่อยกว่าตลอดกาล ★ = ปักหมุด" accent="var(--gold)" />
          <NumberPicker selected={selected} onSelect={setSelected} back2Freq={back2Freq} back2Max={back2Max} pinned={pinned} />
          <div style={{ marginTop: 10 }}>
            <Legend kind="warm" minLabel="0" maxLabel={`${back2Max}`} />
          </div>
        </Card>
        <Card style={{ flex: 1 }} label="Number detail">
          <SectionLabel tag={`รายละเอียด · ${fmt2(selected)} · ${period}`} title={period === 'All-time' ? 'โปรไฟล์ตลอดกาล' : `โปรไฟล์ ${period}`} accent="var(--gold)"
            right={<div style={{ display: 'flex', gap: 6 }}>
              <Btn onClick={prev}>← ก่อนหน้า</Btn><Btn onClick={next}>ถัดไป →</Btn>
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
              <Kpi label="ออกทั้งหมด" value={hits} sub={`${pct.toFixed(2)}% ของงวด`} mono />
              <Kpi label="เทียบกับที่คาด" value={`${dev >= 0 ? '+' : ''}${dev.toFixed(1)}`} sub={`E = ${expected.toFixed(2)}`} trend={expected > 0 ? dev / expected * 100 : 0} mono />
              <Kpi label="ออกล่าสุด" value={lastDate.split(' ').slice(0, 2).join(' ')} sub={profile.lastSeenIdx >= 0 ? `${profile.lastSeenIdx} งวดที่แล้ว` : 'ไม่เคยบันทึก'} mono />
              <Kpi label="ช่วงห่างยาวสุด" value={profile.longestGap} sub="งวดระหว่างการออก" mono />
            </div>
          </div>
          <div style={{ marginTop: 6 }}>
            <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>
              ออกต่อปี · {yearSpan}
            </div>
            <Sparkline data={profile.hitsPerYear} labels={profile.yearLabels} />
          </div>
        </Card>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }} label="Number timeline">
          <SectionLabel tag="ไทม์ไลน์" title="งวดล่าสุด" accent="var(--gold)" />
          <Timeline n={selected} draws={filtered} />
          <div style={{ marginTop: 14 }}><MonthCalendarHeat n={selected} draws={filtered} /></div>
        </Card>
        <Card style={{ flex: 1 }} label="Co-occurrence">
          <SectionLabel tag="การออกร่วม" title="งวดข้างเคียง" sub="เลข 2 หลักที่ออกก่อนหรือหลังการออกทันที" accent="var(--gold)" />
          <div>
            {profile.cooccurrence.length === 0
              ? <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>ไม่มีข้างเคียง — ไม่เคยออกเลขนี้</div>
              : profile.cooccurrence.map((it, i) => <RankItem key={it.n} rank={i + 1} n={it.n} c={it.c} max={coMax} kind="warm" suffix="×" />)
            }
          </div>
          <div style={{ marginTop: 8 }}>
            <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>แท็ก</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <Pill>หลักสิบ · {Math.floor(selected / 10)}</Pill>
              <Pill>หลักหน่วย · {selected % 10}</Pill>
              <Pill>{selected % 2 === 0 ? 'คู่' : 'คี่'}</Pill>
              <Pill>ผลรวม · {Math.floor(selected / 10) + selected % 10}</Pill>
              <Pill>{Math.floor(selected / 10) === selected % 10 ? 'แฝด' : 'ไม่แฝด'}</Pill>
              {selPinned && <Pill>ปักหมุด ★</Pill>}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
