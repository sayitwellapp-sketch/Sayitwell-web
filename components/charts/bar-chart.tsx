export function BarChart({
  values,
  colors,
  height = 150,
  label = "bar chart",
}: {
  values: number[] | number[][];
  colors: string[];
  height?: number;
  label?: string;
}) {
  const W = 600;
  const H = height;
  const n = values.length;
  const bw = (W / n) * 0.62;
  const mx = Math.max(
    ...values.map((v) => (Array.isArray(v) ? v.reduce((a, b) => a + b, 0) : v)),
  );

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
    >
      {values.map((v, i) => {
        const arr = Array.isArray(v) ? v : [v];
        let y = H;
        return arr.map((x, j) => {
          const bh = (x / mx) * (H - 8);
          y -= bh;
          return (
            <rect
              key={`${i}-${j}`}
              x={i * (W / n) + (W / n - bw) / 2}
              y={y}
              width={bw}
              height={bh}
              rx={j === arr.length - 1 ? 4 : 0}
              fill={colors[j]}
            />
          );
        });
      })}
    </svg>
  );
}
