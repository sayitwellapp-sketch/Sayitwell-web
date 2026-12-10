import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";
import type { CSSProperties } from "react";

export function Avatar({
  name,
  background,
  size = 34,
  className,
}: {
  name: string;
  background?: string;
  size?: number;
  className?: string;
}) {
  const style: CSSProperties = {
    width: size,
    height: size,
    background:
      background ?? "linear-gradient(140deg,#3D74FF,#7B5CF0)",
    fontSize: size > 40 ? 16 : 13,
  };

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-extrabold text-white",
        className,
      )}
      style={style}
    >
      {initials(name)}
    </span>
  );
}
