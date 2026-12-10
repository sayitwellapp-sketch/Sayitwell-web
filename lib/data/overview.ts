import { createAdminClient } from "@/lib/supabase/admin";
import { arrFromMrr, mrrFromCounts, PRICING } from "@/lib/pricing";
import { rangeStartDay } from "@/lib/data/range";
import type { DailyMetric, OverviewStatsRow } from "@/lib/types";
import type { RangeKey } from "@/components/ui/range-selector";

export type OverviewPayload = {
  range: RangeKey;
  pricing: typeof PRICING;
  kpis: {
    activeMembers: number;
    mrr: number;
    arr: number;
    trial: number;
    avgScore: number | null;
    payingInRange: number;
    monthly: number;
    yearly: number;
    newRegs: number;
    conversionPct: number;
    canceledWeek: number;
    aiSpendToday: number;
    aiCap: number;
  };
  stores: { apple: number; google: number; web: number };
  events: Array<{
    id: string;
    event_label: string;
    member_name: string;
    store: string;
    occurred_label: string;
    color: string;
  }>;
  attention: Array<{
    id: string;
    icon: string;
    color: string;
    text: string;
    href: string;
  }>;
  services: Array<{ name: string; ok: boolean; note: string | null }>;
  settings: {
    aiModel: string;
    aiRulesVersion: string;
    maintenance: boolean;
  };
  series: {
    days: string[];
    paying: number[];
    takes: number[];
    avgScore: number[];
  };
};

export async function getOverviewStats(
  range: RangeKey = "30d",
): Promise<OverviewPayload> {
  const admin = createAdminClient();
  const now = new Date();
  const [
    statsResult,
    metricsResult,
    eventsResult,
    attentionResult,
    servicesResult,
    settingsResult,
  ] = await Promise.all([
    admin.from("overview_stats").select("*").eq("id", 1).maybeSingle(),
    admin
      .from("daily_metrics")
      .select("*")
      .gte("day", rangeStartDay(range, now))
      .lte("day", now.toISOString().slice(0, 10))
      .order("day", { ascending: true }),
    admin
      .from("subscription_events")
      .select("id, event_label, member_name, store, occurred_label, color")
      .order("created_at", { ascending: false })
      .limit(12),
    admin
      .from("attention_items")
      .select("id, icon, color, text, href")
      .order("sort_order", { ascending: true }),
    admin.from("service_status").select("name, ok, note"),
    admin.from("app_settings").select("*").eq("id", 1).maybeSingle(),
  ]);
  const queryError = [
    statsResult.error,
    metricsResult.error,
    eventsResult.error,
    attentionResult.error,
    servicesResult.error,
    settingsResult.error,
  ].find(Boolean);
  if (queryError) throw queryError;

  const row = (statsResult.data ?? {
    active_members: 0,
    monthly_members: 0,
    yearly_members: 0,
    trial_members: 0,
    new_week: 0,
    conversion_pct: 0,
    cancel_week: 0,
    store_apple: 0,
    store_google: 0,
    store_web: 0,
  }) as OverviewStatsRow;
  const days = (metricsResult.data ?? []) as DailyMetric[];
  const latest = days.at(-1);
  const today = now.toISOString().slice(0, 10);
  const todaysMetric = days.find((metric) => metric.day === today);
  const mrr = mrrFromCounts(row.monthly_members, row.yearly_members);
  const aiSpendToday = todaysMetric
    ? Number(todaysMetric.cost_stt) +
      Number(todaysMetric.cost_ai) +
      Number(todaysMetric.cost_tts)
    : 0;
  const payingInRange = days.reduce(
    (sum, d) => sum + Number(d.new_monthly) + Number(d.new_yearly),
    0,
  );

  return {
    range,
    pricing: PRICING,
    kpis: {
      activeMembers: row.active_members,
      mrr,
      arr: arrFromMrr(mrr),
      trial: row.trial_members,
      avgScore: latest ? Number(latest.avg_score) : null,
      payingInRange,
      monthly: row.monthly_members,
      yearly: row.yearly_members,
      newRegs: row.new_week,
      conversionPct: row.conversion_pct,
      canceledWeek: row.cancel_week,
      aiSpendToday: +aiSpendToday.toFixed(2),
      aiCap: 25,
    },
    stores: {
      apple: row.store_apple,
      google: row.store_google,
      web: row.store_web,
    },
    events: eventsResult.data ?? [],
    attention: attentionResult.data ?? [],
    services: servicesResult.data ?? [],
    settings: {
      aiModel: settingsResult.data?.scoring_model ?? "—",
      aiRulesVersion: settingsResult.data?.rules_version ?? "—",
      maintenance: Boolean(settingsResult.data?.maintenance),
    },
    series: {
      days: days.map((d) => d.day),
      paying: days.map((d) => d.paying_members),
      takes: days.map((d) => d.takes),
      avgScore: days.map((d) => Number(d.avg_score)),
    },
  };
}
