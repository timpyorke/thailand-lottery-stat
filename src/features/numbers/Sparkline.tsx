interface SparklineProps {
  data: number[];
  labels?: string[];
}

export function Sparkline({ data, labels }: SparklineProps) {
  const w = 440, h = 80, pad = 8;
  const max = Math.max(...data, 1);
  if (data.length < 2) {
    return <div className="mono" style={{ fontSize: 11, color: 'var(--ink-mute)' }}>insufficient data</div>;
  }
  const stepX = (w - pad * 2) / (data.length - 1);
  const pts = data.map((v, i) => [pad + i * stepX, h - pad - (v / max) * (h - pad * 2)] as [number, number]);
  const path = 'M' + pts.map(p => p.join(',')).join(' L');
  const area = path + ` L${w - pad},${h - pad} L${pad},${h - pad} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h}>
      <defs>
        <linearGradient id="spk" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.78 0.16 60)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="oklch(0.78 0.16 60)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#spk)" />
      <path d={path} fill="none" stroke="oklch(0.84 0.14 85)" strokeWidth="1.5" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="1.8" fill="oklch(0.84 0.14 85)">
          {labels && <title>{`${labels[i]} · ${data[i]} hit${data[i] === 1 ? '' : 's'}`}</title>}
        </circle>
      ))}
    </svg>
  );
}
