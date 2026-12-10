import { cn } from "@/lib/cn";
import type { HTMLAttributes, ReactNode } from "react";

export function Tag({
  color,
  className,
  style,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  color?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[11.5px] font-extrabold whitespace-nowrap",
        className,
      )}
      style={{
        background: color ? `${color}1f` : undefined,
        color,
        ...style,
      }}
      {...props}
    >
      {children}
    </span>
  );
}

export function Pill({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[12.5px] font-bold",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function LiveDot({ ok = true }: { ok?: boolean }) {
  return (
    <span
      className="inline-block h-2 w-2 rounded-full"
      style={{
        background: ok ? "var(--green)" : "#C2401F",
        boxShadow: ok
          ? "0 0 0 3px #1DB58F33"
          : "0 0 0 3px #C2401F33",
      }}
    />
  );
}
