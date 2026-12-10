"use client";

import { cn } from "@/lib/cn";

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  className,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex flex-wrap rounded-xl bg-[#E9EEF6] p-[3px]",
        className,
      )}
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            "rounded-[9px] px-3 py-1.5 text-[12.5px] font-bold text-muted",
            value === opt.value &&
              "bg-white text-navy shadow-[0_1px_4px_#06143318]",
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
