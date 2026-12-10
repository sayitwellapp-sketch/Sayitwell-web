"use client";

import { Icon } from "@/components/icons";
import { C } from "@/lib/colors";
import { cn } from "@/lib/cn";

export function SearchInput({
  value,
  onChange,
  placeholder = "Search",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-w-[240px] items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 max-[900px]:min-w-0 max-[900px]:flex-1",
        className,
      )}
    >
      <Icon name="search" size={16} style={{ color: C.muted }} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 border-0 bg-transparent outline-none"
      />
    </div>
  );
}
