import { cn } from "@/lib/cn";
import type { HTMLAttributes, ReactNode } from "react";

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-[20px] border border-line bg-white p-[18px]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  note,
  action,
}: {
  title: ReactNode;
  note?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2.5">
      <div className="min-w-0">
        <h3 className="text-[15px] tracking-[-0.01em] font-bold">{title}</h3>
        {note ? <div className="note mt-0.5">{note}</div> : null}
      </div>
      {action}
    </div>
  );
}

export function Note({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "note flex items-center gap-1.5 text-xs text-soft",
        className,
      )}
    >
      {children}
    </div>
  );
}
