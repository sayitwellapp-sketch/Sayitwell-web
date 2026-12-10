import { cn } from "@/lib/cn";
import type { HTMLAttributes } from "react";

const cols = {
  2: "grid-cols-1 min-[901px]:grid-cols-2",
  3: "grid-cols-1 min-[901px]:grid-cols-3",
  4: "grid-cols-2 min-[901px]:grid-cols-4",
  "2-1": "grid-cols-1 min-[901px]:grid-cols-[2fr_1fr]",
  "1-2": "grid-cols-1 min-[901px]:grid-cols-[1fr_2fr]",
} as const;

export function Grid({
  columns = 2,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  columns?: keyof typeof cols;
}) {
  return (
    <div className={cn("grid gap-3.5", cols[columns], className)} {...props} />
  );
}
