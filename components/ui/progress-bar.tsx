export function ProgressBar({
  value,
  color,
}: {
  value: number;
  color: string;
}) {
  return (
    <div className="h-2 overflow-hidden rounded-[9px] bg-[#EEF2F7]">
      <div
        className="h-2 rounded-[9px]"
        style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }}
      />
    </div>
  );
}
