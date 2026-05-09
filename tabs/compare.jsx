/* Compare tab — diff two periods */

function PeriodPicker({label, value, onChange, options, accent}){
  return (
    <div style={{display:"flex",flexDirection:"column",gap:6}}>
      <div className="mono" style={{fontSize:10,letterSpacing:"0.1em",color:"var(--ink-mute)",textTransform:"uppercase"}}>{label}</div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
        {options.map(o=>(
          <button key={o} onClick={()=>onChange(o)} className="mono" style={{
            padding:"7px 11px",borderRadius:6,fontSize:11,
            border: value===o?`1px solid ${accent}`:"1px solid var(--line-2)",
            color: value===o?accent:"var(--ink-dim)",
            background: value===o?"rgba(217,170,90,0.06)":"transparent"
          }}>{o}</button>
        ))}
      </div>
    </div>
  );
}

function buildFreq(seed,total){
  const r = mulberry32(seed);
  const f = new Array(100).fill(0);
  for(let i=0;i<total;i++) f[Math.floor(r()*100)]++;
  return f;
}

function CompareTab(){
  const [periodA,setA] = useState("All-time");
  const [periodB,setB] = useState("Last 12 mo");

  const a = useMemo(()=>{
    if(periodA==="All-time") return {f:back2Freq, n:DRAWS.length, label:"All-time"};
    if(periodA==="Last 24 mo") return {f:buildFreq(101, 48), n:48, label:"Last 24 mo"};
    if(periodA==="Last 12 mo") return {f:buildFreq(102, 24), n:24, label:"Last 12 mo"};
    return {f:buildFreq(103, 12), n:12, label:"Last 6 mo"};
  },[periodA]);
  const b = useMemo(()=>{
    if(periodB==="All-time") return {f:back2Freq, n:DRAWS.length, label:"All-time"};
    if(periodB==="Last 24 mo") return {f:buildFreq(201, 48), n:48, label:"Last 24 mo"};
    if(periodB==="Last 12 mo") return {f:buildFreq(202, 24), n:24, label:"Last 12 mo"};
    return {f:buildFreq(203, 12), n:12, label:"Last 6 mo"};
  },[periodB]);

  // diff: rate per 100 draws
  const diff = a.f.map((va,i)=> (va/a.n*100) - (b.f[i]/b.n*100));
  const diffMax = Math.max(...diff.map(Math.abs));

  const aMax = Math.max(...a.f);
  const bMax = Math.max(...b.f);

  const upliftTop = diff.map((v,n)=>({n,v})).sort((x,y)=>y.v-x.v).slice(0,5);
  const downsideTop = diff.map((v,n)=>({n,v})).sort((x,y)=>x.v-y.v).slice(0,5);

  const [hoveredA,setHoveredA] = useState(null);
  const [hoveredB,setHoveredB] = useState(null);
  const [hoveredD,setHoveredD] = useState(null);

  return (
    <div style={{display:"flex",flexDirection:"column",gap:22}} data-screen-label="Compare">
      <PageHeader
        eyebrow="Compare / Two-period diff"
        title="Hot vs cold across periods"
        sub="Pick two date windows. The middle matrix shows where each number got hotter (green) or colder (red) per 100 draws."
        controls={<><Btn>2-digit back ▾</Btn><Btn variant="primary">Save snapshot</Btn></>}
      />
      <Card label="Period pickers">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
          <PeriodPicker label="Period A" value={periodA} onChange={setA} options={["All-time","Last 24 mo","Last 12 mo","Last 6 mo"]} accent="var(--gold)"/>
          <PeriodPicker label="Period B" value={periodB} onChange={setB} options={["All-time","Last 24 mo","Last 12 mo","Last 6 mo"]} accent="var(--cool)"/>
        </div>
      </Card>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:18,alignItems:"stretch"}}>
        <Card style={{flex:1}} label="Period A matrix">
          <SectionLabel tag={`A · ${a.label}`} title={`${a.n.toLocaleString()} draws`} accent="var(--gold)"/>
          <DotMatrix freq={a.f} max={aMax} kind="warm" hovered={hoveredA} setHovered={setHoveredA} cell={30} gap={3}/>
          <div style={{marginTop:6}}><Legend kind="warm" minLabel="0" maxLabel={`${aMax}`}/></div>
        </Card>
        <Card style={{flex:1}} label="Diff matrix">
          <SectionLabel tag="Δ · A − B" title="Diff (per 100 draws)" sub="Green = hotter in A. Red = colder in A." accent="var(--pos)"/>
          <DotMatrix freq={diff} max={diffMax} kind="diff-pos" mode="diff" hovered={hoveredD} setHovered={setHoveredD} cell={30} gap={3}/>
          <div style={{marginTop:6,display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
            <Legend kind="diff-neg" minLabel={`-${diffMax.toFixed(1)}`} maxLabel="0"/>
            <Legend kind="diff-pos" minLabel="0" maxLabel={`+${diffMax.toFixed(1)}`}/>
          </div>
        </Card>
        <Card style={{flex:1}} label="Period B matrix">
          <SectionLabel tag={`B · ${b.label}`} title={`${b.n.toLocaleString()} draws`} accent="var(--cool)"/>
          <DotMatrix freq={b.f} max={bMax} kind="cool" hovered={hoveredB} setHovered={setHoveredB} cell={30} gap={3}/>
          <div style={{marginTop:6}}><Legend kind="cool" minLabel="0" maxLabel={`${bMax}`}/></div>
        </Card>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18,alignItems:"stretch"}}>
        <Card style={{flex:1}} label="Trending up">
          <SectionLabel tag="Trending up" title={`Hotter in ${a.label}`} sub="Largest positive uplift per 100 draws." accent="var(--pos)"/>
          {upliftTop.map((it,i)=>{
            const t = Math.abs(it.v)/diffMax;
            return (
              <div key={it.n} style={{display:"flex",alignItems:"center",gap:10,padding:"7px 0",borderBottom:"1px dashed var(--line)"}}>
                <span className="mono" style={{fontSize:10,color:"var(--ink-mute)",width:18}}>{String(i+1).padStart(2,"0")}</span>
                <div style={{width:30,height:30,borderRadius:6,background:rampColor(t,"diff-pos"),display:"grid",placeItems:"center"}}>
                  <span className="mono" style={{fontSize:11,fontWeight:600,color:t>0.55?"#0a1a10":"#fff"}}>{fmt2(it.n)}</span>
                </div>
                <div style={{flex:1,height:6,background:"var(--bg-2)",borderRadius:99,overflow:"hidden"}}>
                  <div style={{width:`${t*100}%`,height:"100%",background:rampColor(Math.max(0.4,t),"diff-pos")}}></div>
                </div>
                <span className="mono" style={{fontSize:11,color:"var(--pos)",minWidth:54,textAlign:"right"}}>+{it.v.toFixed(2)}/100</span>
              </div>
            );
          })}
        </Card>
        <Card style={{flex:1}} label="Trending down">
          <SectionLabel tag="Trending down" title={`Colder in ${a.label}`} sub="Largest negative gap per 100 draws." accent="var(--neg)"/>
          {downsideTop.map((it,i)=>{
            const t = Math.abs(it.v)/diffMax;
            return (
              <div key={it.n} style={{display:"flex",alignItems:"center",gap:10,padding:"7px 0",borderBottom:"1px dashed var(--line)"}}>
                <span className="mono" style={{fontSize:10,color:"var(--ink-mute)",width:18}}>{String(i+1).padStart(2,"0")}</span>
                <div style={{width:30,height:30,borderRadius:6,background:rampColor(t,"diff-neg"),display:"grid",placeItems:"center"}}>
                  <span className="mono" style={{fontSize:11,fontWeight:600,color:t>0.55?"#1a0a0a":"#fff"}}>{fmt2(it.n)}</span>
                </div>
                <div style={{flex:1,height:6,background:"var(--bg-2)",borderRadius:99,overflow:"hidden"}}>
                  <div style={{width:`${t*100}%`,height:"100%",background:rampColor(Math.max(0.4,t),"diff-neg")}}></div>
                </div>
                <span className="mono" style={{fontSize:11,color:"var(--neg)",minWidth:54,textAlign:"right"}}>{it.v.toFixed(2)}/100</span>
              </div>
            );
          })}
        </Card>
      </div>
    </div>
  );
}

window.CompareTab = CompareTab;
