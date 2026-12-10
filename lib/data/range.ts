import type { RangeKey } from "@/components/ui/range-selector";

export function rangeStart(range: RangeKey, now = new Date()): Date {
  const start = new Date(now);
  if (range === "7d") start.setUTCDate(start.getUTCDate() - 6);
  else if (range === "30d") start.setUTCDate(start.getUTCDate() - 29);
  else if (range === "90d") start.setUTCDate(start.getUTCDate() - 89);
  else start.setUTCFullYear(start.getUTCFullYear() - 1);
  start.setUTCHours(0, 0, 0, 0);
  return start;
}

export function rangeStartDay(range: RangeKey, now = new Date()): string {
  return rangeStart(range, now).toISOString().slice(0, 10);
}
