import { useMemo, useState } from 'react';
import { useDraws } from '@/context/DrawsContext';
import { back2FreqLast } from '@/stats/periods';
import { TOP_N } from '@/domain/constants';
import type { Draw } from '@/domain/types';
import { Btn, Card, DotMatrix, Legend, PageHeader, SectionLabel } from '@/ui';
import { PeriodPicker, type PeriodOption } from './PeriodPicker';
import { TrendingRow } from './TrendingRow';
import { deleteSnapshot, loadSnapshots, saveSnapshot, type Snapshot } from './snapshots';

interface PeriodSlice {
  f: number[];
  n: number;
  label: string;
}

function slice(period: PeriodOption, draws: Draw[], back2Freq: number[]): PeriodSlice {
  switch (period) {
    case 'All-time':   return { f: back2Freq,                n: draws.length, label: 'ตลอดกาล'       };
    case 'Last 24 mo': return { f: back2FreqLast(draws, 48), n: 48,           label: '24 เดือนล่าสุด' };
    case 'Last 12 mo': return { f: back2FreqLast(draws, 24), n: 24,           label: '12 เดือนล่าสุด' };
    case 'Last 6 mo':  return { f: back2FreqLast(draws, 12), n: 12,           label: '6 เดือนล่าสุด'  };
  }
}

function formatStamp(ms: number): string {
  const d = new Date(ms);
  const mm = d.toLocaleString('en', { month: 'short' });
  return `${mm} ${d.getDate()}`;
}

export function CompareTab() {
  const { draws, back2Freq } = useDraws();
  const [periodA, setA] = useState<PeriodOption>('All-time');
  const [periodB, setB] = useState<PeriodOption>('Last 12 mo');
  const [snaps, setSnaps] = useState<Snapshot[]>(() => loadSnapshots());

  const a = useMemo(() => slice(periodA, draws, back2Freq), [periodA, draws, back2Freq]);
  const b = useMemo(() => slice(periodB, draws, back2Freq), [periodB, draws, back2Freq]);

  const { diff, diffMax, aMax, bMax, upliftTop, downsideTop } = useMemo(() => {
    const diff = a.f.map((va, i) => (va / a.n * 100) - (b.f[i] / b.n * 100));
    const diffMax = Math.max(...diff.map(Math.abs));
    const aMax = Math.max(...a.f);
    const bMax = Math.max(...b.f);
    const ranked = diff.map((v, n) => ({ n, v }));
    const upliftTop = [...ranked].sort((x, y) => y.v - x.v).slice(0, TOP_N);
    const downsideTop = [...ranked].sort((x, y) => x.v - y.v).slice(0, TOP_N);
    return { diff, diffMax, aMax, bMax, upliftTop, downsideTop };
  }, [a, b]);

  const [hoveredA, setHoveredA] = useState<number | null>(null);
  const [hoveredB, setHoveredB] = useState<number | null>(null);
  const [hoveredD, setHoveredD] = useState<number | null>(null);

  const handleSave = () => setSnaps(saveSnapshot({ periodA, periodB }));
  const handleRestore = (s: Snapshot) => { setA(s.periodA); setB(s.periodB); };
  const handleDelete = (id: string) => setSnaps(deleteSnapshot(id));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} data-screen-label="Compare">
      <PageHeader
        eyebrow="เปรียบเทียบ / ต่างระหว่างช่วง"
        title="ร้อนแรง vs เย็นชา ในแต่ละช่วง"
        sub="เลือก 2 ช่วงเวลา ตารางกลางแสดงว่าเลขใดร้อนขึ้น (เขียว) หรือเย็นลง (แดง) ต่อ 100 งวด"
        controls={<>
          <Btn variant="primary" onClick={handleSave}>บันทึกภาพ</Btn>
        </>}
      />
      <Card label="เลือกช่วงเวลา">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <PeriodPicker label="ช่วง A" value={periodA} onChange={setA} accent="var(--gold)" />
          <PeriodPicker label="ช่วง B" value={periodB} onChange={setB} accent="var(--cool)" />
        </div>
        {snaps.length > 0 && (
          <div style={{ marginTop: 18 }}>
            <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 8 }}>ภาพที่บันทึก</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {snaps.map(s => (
                <div key={s.id} className="mono" style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '6px 8px 6px 10px', borderRadius: 6,
                  border: '1px solid var(--line-2)', background: 'var(--bg-2)', fontSize: 11,
                }}>
                  <button onClick={() => handleRestore(s)} style={{
                    background: 'none', border: 0, color: 'var(--ink-dim)', cursor: 'pointer', padding: 0,
                  }}>{s.periodA} × {s.periodB} · <span style={{ color: 'var(--ink-mute)' }}>{formatStamp(s.createdAt)}</span></button>
                  <button onClick={() => handleDelete(s.id)} aria-label="ลบภาพ" style={{
                    background: 'none', border: 0, color: 'var(--ink-mute)', cursor: 'pointer', padding: 0, fontSize: 12,
                  }}>×</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }} label="ตารางช่วง A">
          <SectionLabel tag={`A · ${a.label}`} title={`${a.n.toLocaleString()} งวด`} accent="var(--gold)" />
          <DotMatrix freq={a.f} max={aMax} kind="warm" hovered={hoveredA} setHovered={setHoveredA} cell={30} gap={3} />
          <div style={{ marginTop: 6 }}><Legend kind="warm" minLabel="0" maxLabel={`${aMax}`} /></div>
        </Card>
        <Card style={{ flex: 1 }} label="ตารางผลต่าง">
          <SectionLabel tag="Δ · A − B" title="ผลต่าง (ต่อ 100 งวด)" sub="เขียว = ร้อนกว่าใน A แดง = เย็นกว่าใน A" accent="var(--pos)" />
          <DotMatrix freq={diff} max={diffMax} kind="diff-pos" mode="diff" hovered={hoveredD} setHovered={setHoveredD} cell={30} gap={3} />
          <div style={{ marginTop: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <Legend kind="diff-neg" minLabel={`-${diffMax.toFixed(1)}`} maxLabel="0" />
            <Legend kind="diff-pos" minLabel="0" maxLabel={`+${diffMax.toFixed(1)}`} />
          </div>
        </Card>
        <Card style={{ flex: 1 }} label="ตารางช่วง B">
          <SectionLabel tag={`B · ${b.label}`} title={`${b.n.toLocaleString()} งวด`} accent="var(--cool)" />
          <DotMatrix freq={b.f} max={bMax} kind="cool" hovered={hoveredB} setHovered={setHoveredB} cell={30} gap={3} />
          <div style={{ marginTop: 6 }}><Legend kind="cool" minLabel="0" maxLabel={`${bMax}`} /></div>
        </Card>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }} label="แนวโน้มสูงขึ้น">
          <SectionLabel tag="แนวโน้มสูงขึ้น" title={`ร้อนกว่าใน ${a.label}`} sub="การเพิ่มขึ้นสูงสุดต่อ 100 งวด" accent="var(--pos)" />
          {upliftTop.map((it, i) => <TrendingRow key={it.n} rank={i + 1} n={it.n} v={it.v} max={diffMax} direction="up" />)}
        </Card>
        <Card style={{ flex: 1 }} label="แนวโน้มลดลง">
          <SectionLabel tag="แนวโน้มลดลง" title={`เย็นกว่าใน ${a.label}`} sub="ช่องว่างลบสูงสุดต่อ 100 งวด" accent="var(--neg)" />
          {downsideTop.map((it, i) => <TrendingRow key={it.n} rank={i + 1} n={it.n} v={it.v} max={diffMax} direction="down" />)}
        </Card>
      </div>
    </div>
  );
}
