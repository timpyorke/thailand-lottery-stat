import { useMemo, useState } from 'react';
import { useDraws } from '@/context/DrawsContext';
import { rampColor } from '@/domain/color';
import { back2Num, fmt2 } from '@/domain/format';
import { type YearPeriod } from '@/domain/constants';
import { filterByYearPeriod } from '@/stats/yearFilter';
import { chiSquareGoodnessOfFit } from '@/stats/chiSquare';
import { back2Freq as computeBack2Freq } from '@/stats/derive';
import type { Draw } from '@/domain/types';
import { Btn, Card, Kpi, PageHeader, SectionLabel, YearFilter } from '@/ui';

interface BarProps {
  label: string | number;
  value: number;
  max: number;
  color: string;
}

function Bar({ label, value, max, color }: BarProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)', width: 30, textAlign: 'right' }}>{label}</span>
      <div style={{ flex: 1, height: 14, background: 'var(--bg-2)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ width: `${(value / max) * 100}%`, height: '100%', background: color }} />
      </div>
      <span className="mono" style={{ fontSize: 11, color: 'var(--ink)', width: 36, textAlign: 'right' }}>{value}</span>
    </div>
  );
}

type Parity = { EE: number; EO: number; OE: number; OO: number };

const RECENT_WINDOW = 24;

interface Counts { twins: number; consec: number; ee: number; oo: number; total: number }

function countFlags(draws: Draw[]): Counts {
  let twins = 0, consec = 0, ee = 0, oo = 0, total = 0;
  for (const d of draws) {
    const n = back2Num(d);
    if (n === null) continue;
    total++;
    const t = Math.floor(n / 10);
    const u = n % 10;
    if (t === u) twins++;
    if (Math.abs(t - u) === 1) consec++;
    if (t % 2 === 0 && u % 2 === 0) ee++;
    if (t % 2 === 1 && u % 2 === 1) oo++;
  }
  return { twins, consec, ee, oo, total };
}

function pct(n: number, d: number): number {
  return d > 0 ? n / d * 100 : 0;
}

function trendDelta(recent: Counts, all: Counts, key: keyof Omit<Counts, 'total'>): number {
  return pct(recent[key], recent.total) - pct(all[key], all.total);
}

function usePatternStats(draws: Draw[]) {
  return useMemo(() => {
    const sumDist = new Array(19).fill(0) as number[];
    const parity: Parity = { EE: 0, EO: 0, OE: 0, OO: 0 };
    const tensFreq = new Array(10).fill(0) as number[];
    const unitsFreq = new Array(10).fill(0) as number[];
    const joint = Array.from({ length: 10 }, () => new Array(10).fill(0) as number[]);
    let twins = 0, consec = 0, ascending = 0, descending = 0;

    for (const d of draws) {
      const n = back2Num(d);
      if (n === null) continue;
      const t = Math.floor(n / 10);
      const u = n % 10;
      sumDist[t + u]++;
      parity[((t % 2 ? 'O' : 'E') + (u % 2 ? 'O' : 'E')) as keyof Parity]++;
      tensFreq[t]++;
      unitsFreq[u]++;
      joint[t][u]++;
      if (t === u) twins++;
      if (Math.abs(t - u) === 1) consec++;
      if (u - t === 1) ascending++;
      if (t - u === 1) descending++;
    }

    const all = countFlags(draws);
    const recent = countFlags(draws.slice(0, RECENT_WINDOW));
    const trends = {
      twins: trendDelta(recent, all, 'twins'),
      consec: trendDelta(recent, all, 'consec'),
      ee: trendDelta(recent, all, 'ee'),
      oo: trendDelta(recent, all, 'oo'),
    };

    return {
      sumDist, sumMax: Math.max(...sumDist),
      parity, parityMax: Math.max(...Object.values(parity)),
      tensFreq, tensMax: Math.max(...tensFreq),
      unitsFreq, unitsMax: Math.max(...unitsFreq),
      joint, jointMax: Math.max(...joint.flat()),
      twins, consec, ascending, descending,
      trends,
    };
  }, [draws]);
}

export function PatternsTab() {
  const { draws } = useDraws();
  const [period, setPeriod] = useState<YearPeriod>('All-time');
  const [chiOpen, setChiOpen] = useState(false);

  const filtered = useMemo(() => filterByYearPeriod(draws, period), [draws, period]);
  const s = usePatternStats(filtered);
  const total = filtered.length;

  const chi = useMemo(() => {
    if (total === 0) return null;
    return chiSquareGoodnessOfFit(computeBack2Freq(filtered), total / 100);
  }, [filtered, total]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} data-screen-label="Patterns">
      <PageHeader
        eyebrow="รูปแบบ / การกระจาย"
        title="โครงสร้างใต้งวด"
        sub="แบ่งประวัติเลขท้าย 2 หลักตามผลรวม ความคู่คี่ คู่แฝด และลำดับต่อเนื่องเพื่อค้นหาแนวโน้มที่ซ่อนอยู่"
        controls={<>
          <YearFilter value={period} onChange={setPeriod} />
          <Btn variant="primary" onClick={() => setChiOpen(o => !o)}>{chiOpen ? 'ซ่อนการทดสอบ χ²' : 'ทดสอบ χ²'}</Btn>
        </>}
      />
      <div style={{ display: 'flex', gap: 10 }}>
        <Kpi label="งวดคู่แฝด" value={s.twins} sub={`${pct(s.twins, total).toFixed(1)}% ของงวด`} trend={s.trends.twins} mono />
        <Kpi label="เลขต่อเนื่อง" value={s.consec} sub={`${pct(s.consec, total).toFixed(1)}% — ติดกัน`} trend={s.trends.consec} mono />
        <Kpi label="คู่ทั้งหมด" value={s.parity.EE} sub={`${pct(s.parity.EE, total).toFixed(1)}%`} trend={s.trends.ee} mono />
        <Kpi label="คี่ทั้งหมด" value={s.parity.OO} sub={`${pct(s.parity.OO, total).toFixed(1)}%`} trend={s.trends.oo} mono />
      </div>
      {chiOpen && chi && (
        <Card label="การทดสอบไคสแควร์">
          <SectionLabel tag="χ² ความพอดี" title="เลขท้าย 2 หลัก vs สม่ำเสมอ" sub={`ทดสอบความถี่เลขท้าย 2 หลักที่สังเกตได้กับค่าคาด ${(total / 100).toFixed(2)} ต่อช่อง จาก ${total.toLocaleString()} งวด (${period})`} accent="var(--cool)" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
            <Stat label="χ²" value={chi.chi2.toFixed(2)} />
            <Stat label="df" value={String(chi.df)} />
            <Stat label="ค่า p" value={chi.pValue < 0.001 ? '< 0.001' : chi.pValue.toFixed(3)} />
            <Stat label="สรุป" value={chi.verdict} small />
          </div>
        </Card>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }} label="ผลรวมหลัก">
          <SectionLabel tag="การกระจาย" title="ผลรวมของหลัก" sub="การกระจายสามเหลี่ยมสูงสุดที่ 9 เปรียบเทียบที่สังเกตกับทฤษฎี" accent="var(--gold)" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {s.sumDist.map((v, i) => (
              <Bar key={i} label={i} value={v} max={s.sumMax} color={rampColor(0.4 + v / s.sumMax * 0.6, 'warm')} />
            ))}
          </div>
        </Card>
        <Card style={{ flex: 1 }} label="ตารางความคู่คี่">
          <SectionLabel tag="ความคู่คี่" title="หลักสิบ × หลักหน่วย คู่/คี่" sub="การแบ่งคู่/คี่สำหรับสองตำแหน่ง" accent="var(--cool)" />
          <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 1fr', gap: 0, border: '1px solid var(--line-2)', borderRadius: 8, overflow: 'hidden' }}>
            <div style={{ background: 'var(--panel-2)', padding: '10px 12px', fontSize: 11, color: 'var(--ink-mute)' }}></div>
            <div style={{ background: 'var(--panel-2)', padding: '10px 12px', fontSize: 11, color: 'var(--ink-mute)', textAlign: 'center' }}>หลักหน่วย · คู่</div>
            <div style={{ background: 'var(--panel-2)', padding: '10px 12px', fontSize: 11, color: 'var(--ink-mute)', textAlign: 'center' }}>หลักหน่วย · คี่</div>
            {([['หลักสิบ · คู่', 'EE', 'EO'], ['หลักสิบ · คี่', 'OE', 'OO']] as const).map(([lbl, a, b]) => (
              <div key={lbl} style={{ display: 'contents' }}>
                <div style={{ background: 'var(--panel-2)', padding: '22px 12px', fontSize: 11, color: 'var(--ink-mute)' }}>{lbl}</div>
                {[a, b].map(k => {
                  const v = s.parity[k as keyof Parity];
                  const t = v / s.parityMax;
                  return (
                    <div key={k} style={{ padding: '22px 12px', background: rampColor(t, 'cool'), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, borderLeft: '1px solid var(--line-2)' }}>
                      <span className="mono" style={{ fontSize: 24, fontWeight: 600, color: t > 0.55 ? '#1a140a' : '#fff' }}>{v}</span>
                      <span className="mono" style={{ fontSize: 10, color: t > 0.55 ? 'rgba(20,18,12,0.7)' : 'var(--ink-mute)' }}>{(v / total * 100).toFixed(1)}%</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>คู่เพิ่มขึ้น (t&lt;u, |Δ|=1)</div>
              <div className="mono" style={{ fontSize: 24, fontWeight: 600 }}>{s.ascending}</div>
            </div>
            <div>
              <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>คู่ลดลง (t&gt;u, |Δ|=1)</div>
              <div className="mono" style={{ fontSize: 24, fontWeight: 600 }}>{s.descending}</div>
            </div>
          </div>
        </Card>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }} label="หลักสิบ vs หลักหน่วย">
          <SectionLabel tag="ค่าขอบ" title="ตำแหน่งหลักสิบ vs หลักหน่วย" sub="ความถี่หลักต่อตำแหน่ง ควรสม่ำเสมอตามเวลา" accent="var(--gold)" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--ink-mute)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>หลักสิบ</div>
              {s.tensFreq.map((v, i) => <Bar key={i} label={i} value={v} max={s.tensMax} color={rampColor(0.5, 'warm')} />)}
            </div>
            <div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--ink-mute)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>หลักหน่วย</div>
              {s.unitsFreq.map((v, i) => <Bar key={i} label={i} value={v} max={s.unitsMax} color={rampColor(0.5, 'cool')} />)}
            </div>
          </div>
        </Card>
        <Card style={{ flex: 1 }} label="ตารางความร้อนรวม">
          <SectionLabel tag="รวม" title="ตารางความร้อน หลักสิบ × หลักหน่วย" sub="ข้อมูลเดียวกับตารางภาพรวม เรียงลำดับตามแถว/คอลัมน์ที่คาดทางสถิติ" accent="var(--cool)" />
          <div style={{ display: 'flex', gap: 14 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3, paddingTop: 18 }}>
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} className="mono" style={{ height: 30, display: 'grid', placeItems: 'center', fontSize: 10, color: 'var(--ink-mute)', width: 14 }}>{i}</div>
              ))}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10,1fr)', gap: 3, marginBottom: 3 }}>
                {Array.from({ length: 10 }, (_, i) => (
                  <div key={i} className="mono" style={{ textAlign: 'center', fontSize: 10, color: 'var(--ink-mute)' }}>{i}</div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10,1fr)', gap: 3 }}>
                {s.joint.flat().map((v, i) => {
                  const t = v / s.jointMax;
                  const num = Math.floor(i / 10) * 10 + i % 10;
                  return (
                    <div key={i} title={`${fmt2(num)} — ${v}`} style={{
                      aspectRatio: '1', borderRadius: 4, background: rampColor(t, 'cool'),
                      display: 'grid', placeItems: 'center',
                    }}>
                      <span className="mono" style={{ fontSize: 9, color: t > 0.55 ? '#1a140a' : 'rgba(255,255,255,0.4)' }}>{v || ''}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div>
      <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>{label}</div>
      <div className="mono" style={{ fontSize: small ? 13 : 22, fontWeight: 600, color: 'var(--ink)' }}>{value}</div>
    </div>
  );
}
