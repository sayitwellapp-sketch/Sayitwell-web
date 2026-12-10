export function LineChart({
  values,
  color,
  height = 150,
  min,
  max,
  label = "chart",
}: {
  values: number[];
  color: string;
  height?: number;
  min?: number;
  max?: number;
  label?: string;
}) {
  const W = 600;
  const H = height;
  const pad = 6;
  const mn = min ?? Math.min(...values) * 0.95;
  const mx = max ?? Math.max(...values) * 1.03;
  const pts = values.map((v, i) => [
    pad + (i * (W - 2 * pad)) / (values.length - 1),
    H - pad - ((v - mn) / (mx - mn)) * (H - 2 * pad),
  ]);
  const d = pts
    .map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(" ");
  const gid = `lg-${label.replace(/\W+/g, "")}-${height}`;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".25" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line
          key={f}
          x1="0"
          x2={W}
          y1={H * f}
          y2={H * f}
          stroke="#EEF2F7"
        />
      ))}
      <path
        d={`${d} L${pts.at(-1)![0]} ${H} L${pts[0][0]} ${H}Z`}
        fill={`url(#${gid})`}
      />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="3"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChartAxis({ labels }: { labels: string[] }) {
  return (
    <div className="mt-1.5 flex justify-between text-[11px] font-bold text-soft">
      {labels.map((l) => (
        <span key={l}>{l}</span>
      ))}
    </div>
  );
}
