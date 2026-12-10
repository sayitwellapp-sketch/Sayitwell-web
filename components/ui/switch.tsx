"use client";

import { cn } from "@/lib/cn";

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange?: (next: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={checked}
      onClick={() => onChange?.(!checked)}
      className={cn(
        "relative h-6 w-[42px] shrink-0 rounded-full bg-[#D5DDE8] transition-colors",
        checked && "bg-teal",
      )}
    >
      <span
        className={cn(
          "absolute top-[3px] left-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_3px_#0003] transition-all",
          checked && "left-[21px]",
        )}
      />
    </button>
  );
}
