import type { MemberPlan, StoreSource } from "@/lib/types";

export const PLAN_LABEL: Record<MemberPlan, string> = {
  yearly: "Yearly",
  monthly: "Monthly",
  trial: "Trial",
  lapsed: "Lapsed",
};

export const STORE_LABEL: Record<StoreSource, string> = {
  apple: "Apple",
  google: "Google",
  web: "Web",
};

export function formatDayLabel(isoDate: string) {
  return new Date(`${isoDate}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

export function chartAxisLabels(days: string[]) {
  if (days.length === 0) return [] as string[];
  const picks = [
    days[0],
    days[Math.floor(days.length / 3)],
    days[Math.floor((days.length * 2) / 3)],
    days[days.length - 1],
  ];
  return picks.map(formatDayLabel);
}

export function relativeLastSeen(iso: string | null) {
  if (!iso) return "Never";
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  if (diff < 60_000) return "Now";
  if (diff < 3_600_000) return `${Math.max(1, Math.round(diff / 60_000))} min ago`;
  if (diff < 86_400_000) return `${Math.max(1, Math.round(diff / 3_600_000))} h ago`;
  if (diff < 172_800_000) return "Yesterday";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}
