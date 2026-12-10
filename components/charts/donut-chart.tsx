export function DonutChart({
  parts,
  size = 150,
  label = "donut",
}: {
  parts: [string, number, string][];
  size?: number;
  label?: string;
}) {
  let a = 0;
  const tot = parts.reduce((s, p) => s + p[1], 0);
  const r = 56;
  const c = 2 * Math.PI * r;

  return (
    <svg
      viewBox="0 0 150 150"
      width={size}
      height={size}
      role="img"
      aria-label={label}
    >
      <circle
        cx="75"
        cy="75"
        r={r}
        fill="none"
        stroke="#EEF2F7"
        strokeWidth="18"
      />
      {parts.map(([_, v, col]) => {
        const len = (v / tot) * c;
        const offset = -a;
        a += len;
        return (
          <circle
            key={_}
            cx="75"
            cy="75"
            r={r}
            fill="none"
            stroke={col}
            strokeWidth="18"
            strokeDasharray={`${len} ${c - len}`}
            strokeDashoffset={offset}
            transform="rotate(-90 75 75)"
          />
        );
      })}
    </svg>
  );
}
