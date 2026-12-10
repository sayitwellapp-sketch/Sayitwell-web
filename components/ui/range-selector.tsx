"use client";

import { SegmentedControl } from "./segmented";

export type RangeKey = "7d" | "30d" | "90d" | "12m";

const OPTIONS: { value: RangeKey; label: string }[] = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "12m", label: "12 months" },
];

export function RangeSelector({
  value,
  onChange,
}: {
  value: RangeKey;
  onChange: (value: RangeKey) => void;
}) {
  return (
    <SegmentedControl value={value} options={OPTIONS} onChange={onChange} />
  );
}
