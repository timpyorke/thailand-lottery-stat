/* Shared helpers, data, components — globals via window. */

const { useState, useMemo, useEffect, useRef } = React;

/* ---------- Deterministic mock data ---------- */
function mulberry32(seed){let t=seed>>>0;return function(){t+=0x6D2B79F5;let r=t;r=Math.imul(r^r>>>15,r|1);r^=r+Math.imul(r^r>>>7,r|61);return((r^r>>>14)>>>0)/4294967296}}

const ALL_TIME_DRAWS = 1147;
const TODAY_DATE = "16 May 2026";

const allTimeRand = mulberry32(20260508);
const todayRand   = mulberry32(20265082);
const drawListRand= mulberry32(11111);

/* allTimeFreq: 100 buckets */
const allTimeFreq = (() => {
  const f = new Array(100).fill(0);
  for(let i=0;i<ALL_TIME_DRAWS;i++){ f[Math.floor(allTimeRand()*100)]++; }
  [27,69,42,88,14,7,99,55].forEach(n => f[n] += 4 + Math.floor(allTimeRand()*5));
  return f;
})();
const todayFreq = (() => {
  const f = new Array(100).fill(0);
  for(let i=0;i<24;i++){ f[Math.floor(todayRand()*100)]++; }
  f[21] = Math.max(f[21], 3);
  return f;
})();

const allTimeMax = Math.max(...allTimeFreq);
const todayMax   = Math.max(...todayFreq);
const allTimeTop = [...allTimeFreq.map((c,n)=>({n,c}))].sort((a,b)=>b.c-a.c).slice(0,5);
const allTimeBot = [...allTimeFreq.map((c,n)=>({n,c}))].sort((a,b)=>a.c-b.c).slice(0,5);
const todayTop   = [...todayFreq.map((c,n)=>({n,c}))].sort((a,b)=>b.c-a.c).slice(0,5);

/* Generate a list of fake draws (most recent first) */
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const DRAWS = (() => {
  const arr = [];
  let y = 2026, m = 4 /*May*/, d = 16;
  for(let i=0;i<ALL_TIME_DRAWS;i++){
    const first  = String(Math.floor(drawListRand()*1_000_000)).padStart(6,"0");
    const back2  = String(Math.floor(drawListRand()*100)).padStart(2,"0");
    const f3a    = String(Math.floor(drawListRand()*1000)).padStart(3,"0");
    const f3b    = String(Math.floor(drawListRand()*1000)).padStart(3,"0");
    const b3a    = String(Math.floor(drawListRand()*1000)).padStart(3,"0");
    const b3b    = String(Math.floor(drawListRand()*1000)).padStart(3,"0");
    arr.push({date:`${String(d).padStart(2,"0")} ${MONTHS[m]} ${y}`, y, m, d, first, back2, f3:[f3a,f3b], b3:[b3a,b3b]});
    // step back 15 days
    d -= 15;
    if(d < 1){ m -= 1; d += 30; if(m<0){m=11; y-=1;} }
  }
  // Pin first row to known values
  arr[0].first = "748321"; arr[0].back2 = "21";
  arr[0].f3 = ["428","916"]; arr[0].b3 = ["057","283"];
  return arr;
})();

/* Keep first ~1000 to match ALL_TIME_DRAWS, computed back2 frequencies should roughly match allTimeFreq.
   We'll re-derive frequencies from DRAWS so number views align with archive. */
const back2Freq = (() => {
  const f = new Array(100).fill(0);
  DRAWS.forEach(d => { f[parseInt(d.back2,10)]++; });
  // Bias hot/cold gently for narrative
  [27,69,42,88,14,7].forEach(n => f[n] += 3);
  [33,11,90].forEach(n => f[n] = Math.max(0, f[n]-2));
  return f;
})();
const back2Max = Math.max(...back2Freq);
const back2Top = [...back2Freq.map((c,n)=>({n,c}))].sort((a,b)=>b.c-a.c).slice(0,10);

/* Helpers */
const fmt2 = n => String(n).padStart(2,"0");
function rampColor(t, kind){
  if (t <= 0.001) return "#1d2230";
  if (kind === "warm"){
    const L = 0.32 + t * 0.55;
    const C = 0.05 + t * 0.14;
    const H = 70 - t*15;
    return `oklch(${L} ${C} ${H})`;
  } else if (kind === "diff-pos"){
    const L = 0.32 + t * 0.55;
    return `oklch(${L} ${0.04+t*0.13} 150)`;
  } else if (kind === "diff-neg"){
    const L = 0.32 + t * 0.55;
    return `oklch(${L} ${0.04+t*0.13} 25)`;
  } else {
    const L = 0.32 + t * 0.55;
    const C = 0.04 + t * 0.12;
    const H = 250 - t*30;
    return `oklch(${L} ${C} ${H})`;
  }
}

/* ---------- Common components ---------- */
function Kpi({label,value,sub,trend,mono}){
  return (
    <div style={{
      flex:"1 1 0",minWidth:0,
      padding:"16px 18px",border:"1px solid var(--line)",borderRadius:10,background:"var(--panel)",
      display:"flex",flexDirection:"column",gap:6
    }}>
      <div style={{fontSize:11,color:"var(--ink-mute)",letterSpacing:"0.06em",textTransform:"uppercase"}}>{label}</div>
      <div className={mono?"mono":""} style={{fontSize:26,fontWeight:600,letterSpacing:"-0.02em",lineHeight:1}}>{value}</div>
      <div style={{display:"flex",alignItems:"center",gap:8,fontSize:12,color:"var(--ink-dim)"}}>
        {trend !== undefined && (
          <span className="mono" style={{
            color:trend>=0?"var(--pos)":"var(--neg)",fontSize:11,
            padding:"2px 6px",borderRadius:4,background:trend>=0?"rgba(120,200,150,0.08)":"rgba(220,120,120,0.08)"
          }}>{trend>=0?"▲":"▼"} {Math.abs(trend).toFixed(2)}%</span>
        )}
        <span>{sub}</span>
      </div>
    </div>
  );
}

function SectionLabel({tag, title, sub, accent, right}){
  return (
    <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",marginBottom:18,gap:16}}>
      <div>
        <div className="mono" style={{
          fontSize:10,letterSpacing:"0.14em",textTransform:"uppercase",color:accent,marginBottom:6,
          display:"flex",alignItems:"center",gap:6
        }}>
          <span style={{display:"inline-block",width:6,height:6,background:accent,borderRadius:1}}></span>
          {tag}
        </div>
        <h2 style={{margin:0,fontSize:22,fontWeight:600,letterSpacing:"-0.02em"}}>{title}</h2>
        {sub && <div style={{fontSize:13,color:"var(--ink-dim)",marginTop:4}}>{sub}</div>}
      </div>
      {right}
    </div>
  );
}

function Legend({kind,maxLabel,minLabel,stops:stopsCount=8}){
  const stops = Array.from({length:stopsCount},(_,i)=>i/(stopsCount-1));
  return (
    <div style={{display:"flex",alignItems:"center",gap:10}}>
      <span className="mono" style={{fontSize:10,color:"var(--ink-mute)"}}>{minLabel}</span>
      <div style={{display:"flex",gap:2}}>
        {stops.map(t=>(<div key={t} style={{width:14,height:8,borderRadius:2,background:rampColor(t,kind)}}></div>))}
      </div>
      <span className="mono" style={{fontSize:10,color:"var(--ink-mute)"}}>{maxLabel}</span>
    </div>
  );
}

function RankItem({rank, n, c, max, kind, suffix}){
  const t = max>0?c/max:0;
  return (
    <div style={{display:"flex",alignItems:"center",gap:10,padding:"7px 0",borderBottom:"1px dashed var(--line)"}}>
      <span className="mono" style={{fontSize:10,color:"var(--ink-mute)",width:18}}>{String(rank).padStart(2,"0")}</span>
      <div style={{width:30,height:30,borderRadius:6,background:rampColor(t,kind),display:"grid",placeItems:"center"}}>
        <span className="mono" style={{fontSize:11,fontWeight:600,color:t>0.55?"#1a140a":"#fff"}}>{fmt2(n)}</span>
      </div>
      <div style={{flex:1,height:6,background:"var(--bg-2)",borderRadius:99,overflow:"hidden"}}>
        <div style={{width:`${t*100}%`,height:"100%",background:rampColor(Math.max(0.4,t),kind)}}></div>
      </div>
      <span className="mono" style={{fontSize:11,color:"var(--ink)",minWidth:24,textAlign:"right"}}>{c}{suffix||""}</span>
    </div>
  );
}

function Card({children, style, label}){
  return (
    <section style={{
      background:"var(--panel)",border:"1px solid var(--line)",borderRadius:14,
      padding:"22px 24px",display:"flex",flexDirection:"column",gap:18,position:"relative",overflow:"hidden",
      ...(style||{})
    }} data-screen-label={label}>
      {children}
    </section>
  );
}

function Pill({children, accent, dashed}){
  return (
    <span className="mono" style={{
      fontSize:11,padding:"4px 8px",borderRadius:6,
      border: dashed?"1px dashed var(--line-2)":"1px solid var(--line-2)",
      color: accent || "var(--ink-dim)",
      background:"transparent"
    }}>{children}</span>
  );
}

function PageHeader({eyebrow, title, sub, controls}){
  return (
    <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",gap:20,flexWrap:"wrap"}}>
      <div>
        <div className="mono" style={{fontSize:11,color:"var(--ink-mute)",letterSpacing:"0.12em",textTransform:"uppercase"}}>{eyebrow}</div>
        <h1 style={{margin:"6px 0 0",fontSize:30,fontWeight:600,letterSpacing:"-0.02em"}}>{title}</h1>
        {sub && <div style={{fontSize:13,color:"var(--ink-dim)",marginTop:4,maxWidth:780}}>{sub}</div>}
      </div>
      {controls && <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{controls}</div>}
    </div>
  );
}

function Btn({children, variant, ...rest}){
  const styles = {
    base: {padding:"8px 12px",border:"1px solid var(--line-2)",borderRadius:7,fontSize:12,color:"var(--ink-dim)"},
    primary: {padding:"8px 12px",border:"1px solid var(--gold)",borderRadius:7,fontSize:12,color:"var(--gold)",background:"rgba(217,170,90,0.06)"}
  };
  return <button className="mono" style={variant==="primary"?styles.primary:styles.base} {...rest}>{children}</button>;
}

/* Dot matrix */
function DotMatrix({freq, max, kind, highlight, hovered, setHovered, cell=38, gap=4, mode}){
  const size = 10*cell + 9*gap;
  return (
    <div style={{display:"flex",gap:18}}>
      <div style={{display:"flex",flexDirection:"column",gap,paddingTop:18}}>
        {Array.from({length:10},(_,r)=>(
          <div key={r} className="mono" style={{height:cell,display:"grid",placeItems:"center",fontSize:10,color:"var(--ink-mute)",width:14}}>{r}</div>
        ))}
      </div>
      <div>
        <div style={{display:"flex",gap,marginBottom:4}}>
          {Array.from({length:10},(_,c)=>(
            <div key={c} className="mono" style={{width:cell,textAlign:"center",fontSize:10,color:"var(--ink-mute)"}}>{c}</div>
          ))}
        </div>
        <div style={{display:"grid",gridTemplateColumns:`repeat(10, ${cell}px)`,gap,width:size}}>
          {Array.from({length:100},(_,i)=>{
            const tens = Math.floor(i/10);
            const units = i%10;
            const n = tens*10 + units;
            const c = freq[n];
            const t = max>0 ? Math.abs(c)/max : 0;
            const isHi = highlight && highlight.includes(n);
            const isHover = hovered === n;
            const cellKind = mode==="diff" ? (c>=0?"diff-pos":"diff-neg") : kind;
            return (
              <button
                key={n}
                onMouseEnter={()=>setHovered && setHovered(n)}
                onMouseLeave={()=>setHovered && setHovered(null)}
                style={{
                  width:cell,height:cell,borderRadius:6,
                  background:rampColor(t,cellKind),
                  border:isHi?`1.5px solid ${kind==="warm"?"var(--gold)":"var(--cool)"}`:"1px solid rgba(255,255,255,0.04)",
                  boxShadow:isHi?`0 0 0 2px rgba(0,0,0,0.4),0 0 14px ${kind==="warm"?"oklch(0.78 0.16 60 / .55)":"oklch(0.70 0.10 230 / .55)"}`:isHover?"0 0 0 1.5px rgba(255,255,255,0.35)":"none",
                  transition:"transform 120ms ease, box-shadow 120ms ease",
                  transform:isHover?"scale(1.06)":"scale(1)",
                  position:"relative",padding:0,cursor:"pointer",display:"grid",placeItems:"center"
                }}
                title={`${fmt2(n)} — ${c}`}
              >
                <span className="mono" style={{
                  fontSize:11,fontWeight:500,
                  color: t > 0.55 ? "rgba(20,18,12,0.9)" : t > 0.15 ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.32)",
                  letterSpacing:"-0.02em"
                }}>{fmt2(n)}</span>
                {isHi && (
                  <span style={{
                    position:"absolute",top:3,right:3,width:5,height:5,borderRadius:99,
                    background:kind==="warm"?"var(--gold)":"var(--cool)",
                    boxShadow:`0 0 8px ${kind==="warm"?"var(--gold)":"var(--cool)"}`
                  }}></span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  // data
  ALL_TIME_DRAWS, TODAY_DATE, MONTHS, DRAWS,
  allTimeFreq, allTimeMax, allTimeTop, allTimeBot,
  todayFreq, todayMax, todayTop,
  back2Freq, back2Max, back2Top,
  // helpers
  fmt2, rampColor, mulberry32,
  // components
  Kpi, SectionLabel, Legend, RankItem, Card, Pill, PageHeader, Btn, DotMatrix
});
