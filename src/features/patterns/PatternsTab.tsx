import { useDraws } from '../context/DrawsContext';
import { rampColor, fmt2 } from '../data/stats';
import { Card, SectionLabel, Kpi, PageHeader, Btn } from '../components';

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

export function PatternsTab() {
  const { draws } = useDraws();

  const sumDist = new Array(19).fill(0) as number[];
  draws.forEach(d => { const n = parseInt(d.back2, 10); sumDist[Math.floor(n / 10) + n % 10]++; });
  const sumMax = Math.max(...sumDist);

  const parity = { EE: 0, EO: 0, OE: 0, OO: 0 };
  draws.forEach(d => {
    const n = parseInt(d.back2, 10), t = Math.floor(n / 10) % 2, u = n % 10 % 2;
    parity[((t ? 'O' : 'E') + (u ? 'O' : 'E')) as keyof typeof parity]++;
  });
  const parityMax = Math.max(...Object.values(parity));

  const tensFreq = new Array(10).fill(0) as number[];
  const unitsFreq = new Array(10).fill(0) as number[];
  draws.forEach(d => { const n = parseInt(d.back2, 10); tensFreq[Math.floor(n / 10)]++; unitsFreq[n % 10]++; });
  const tensMax = Math.max(...tensFreq);
  const unitsMax = Math.max(...unitsFreq);

  let twins = 0, consec = 0, ascending = 0, descending = 0;
  draws.forEach(d => {
    const n = parseInt(d.back2, 10), t = Math.floor(n / 10), u = n % 10;
    if (t === u) twins++;
    if (Math.abs(t - u) === 1) consec++;
    if (u - t === 1) ascending++;
    if (t - u === 1) descending++;
  });

  const joint = Array.from({ length: 10 }, () => new Array(10).fill(0) as number[]);
  draws.forEach(d => { const n = parseInt(d.back2, 10); joint[Math.floor(n / 10)][n % 10]++; });
  const jointMax = Math.max(...joint.flat());

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} data-screen-label="Patterns">
      <PageHeader
        eyebrow="Patterns / Distributional"
        title="Structure beneath the draws"
        sub="Slice the same 2-digit back history by digit-sum, parity, twins and consecutive runs to surface non-obvious tilts."
        controls={<>
          <Btn>2-digit back ▾</Btn>
          <Btn>last 24 yrs ▾</Btn>
          <Btn variant="primary">Run χ² test</Btn>
        </>}
      />
      <div style={{ display: 'flex', gap: 10 }}>
        <Kpi label="Twin draws" value={twins} sub={`${(twins / draws.length * 100).toFixed(1)}% of draws`} trend={+0.4} mono />
        <Kpi label="Consecutive digits" value={consec} sub={`${(consec / draws.length * 100).toFixed(1)}% — adjacent`} trend={-0.2} mono />
        <Kpi label="All-even" value={parity.EE} sub={`${(parity.EE / draws.length * 100).toFixed(1)}%`} mono />
        <Kpi label="All-odd" value={parity.OO} sub={`${(parity.OO / draws.length * 100).toFixed(1)}%`} mono />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }} label="Digit sum">
          <SectionLabel tag="Distribution" title="Sum of digits" sub="Triangular distribution peaks at 9. Compare observed vs theoretical." accent="var(--gold)" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {sumDist.map((v, i) => (
              <Bar key={i} label={i} value={v} max={sumMax} color={rampColor(0.4 + v / sumMax * 0.6, 'warm')} />
            ))}
          </div>
        </Card>
        <Card style={{ flex: 1 }} label="Parity matrix">
          <SectionLabel tag="Parity" title="Tens × Units parity" sub="Even/Odd split for the two positions." accent="var(--cool)" />
          <div style={{ display: 'grid', gridTemplateColumns: '60px 1fr 1fr', gap: 0, border: '1px solid var(--line-2)', borderRadius: 8, overflow: 'hidden' }}>
            <div style={{ background: 'var(--panel-2)', padding: '10px 12px', fontSize: 11, color: 'var(--ink-mute)' }}></div>
            <div style={{ background: 'var(--panel-2)', padding: '10px 12px', fontSize: 11, color: 'var(--ink-mute)', textAlign: 'center' }}>Units · Even</div>
            <div style={{ background: 'var(--panel-2)', padding: '10px 12px', fontSize: 11, color: 'var(--ink-mute)', textAlign: 'center' }}>Units · Odd</div>
            {([['Tens · Even', 'EE', 'EO'], ['Tens · Odd', 'OE', 'OO']] as const).map(([lbl, a, b]) => (
              <div key={lbl} style={{ display: 'contents' }}>
                <div style={{ background: 'var(--panel-2)', padding: '22px 12px', fontSize: 11, color: 'var(--ink-mute)' }}>{lbl}</div>
                {[a, b].map(k => {
                  const v = parity[k as keyof typeof parity];
                  const t = v / parityMax;
                  return (
                    <div key={k} style={{ padding: '22px 12px', background: rampColor(t, 'cool'), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, borderLeft: '1px solid var(--line-2)' }}>
                      <span className="mono" style={{ fontSize: 24, fontWeight: 600, color: t > 0.55 ? '#1a140a' : '#fff' }}>{v}</span>
                      <span className="mono" style={{ fontSize: 10, color: t > 0.55 ? 'rgba(20,18,12,0.7)' : 'var(--ink-mute)' }}>{(v / draws.length * 100).toFixed(1)}%</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>Ascending pairs (t&lt;u, |Δ|=1)</div>
              <div className="mono" style={{ fontSize: 24, fontWeight: 600 }}>{ascending}</div>
            </div>
            <div>
              <div className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: 'var(--ink-mute)', textTransform: 'uppercase', marginBottom: 6 }}>Descending pairs (t&gt;u, |Δ|=1)</div>
              <div className="mono" style={{ fontSize: 24, fontWeight: 600 }}>{descending}</div>
            </div>
          </div>
        </Card>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'stretch' }}>
        <Card style={{ flex: 1 }} label="Tens vs units">
          <SectionLabel tag="Marginals" title="Tens vs units position" sub="Per-position digit frequency. Should be ~uniform over time." accent="var(--gold)" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--ink-mute)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Tens</div>
              {tensFreq.map((v, i) => <Bar key={i} label={i} value={v} max={tensMax} color={rampColor(0.5, 'warm')} />)}
            </div>
            <div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--ink-mute)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>Units</div>
              {unitsFreq.map((v, i) => <Bar key={i} label={i} value={v} max={unitsMax} color={rampColor(0.5, 'cool')} />)}
            </div>
          </div>
        </Card>
        <Card style={{ flex: 1 }} label="Joint heatmap">
          <SectionLabel tag="Joint" title="Tens × units heatmap" sub="Same data as the overview matrix, sorted by the row/column you'd expect statistically." accent="var(--cool)" />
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
                {joint.flat().map((v, i) => {
                  const t = v / jointMax;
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
