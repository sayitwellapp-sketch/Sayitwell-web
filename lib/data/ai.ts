import { createAdminClient } from "@/lib/supabase/admin";
import { mrrFromCounts } from "@/lib/pricing";
import type { RangeKey } from "@/components/ui/range-selector";
import { rangeStartDay } from "@/lib/data/range";
import type { DailyMetric, OverviewStatsRow } from "@/lib/types";

export type FairnessRow = {
  id: string;
  question: string;
  category: string;
  score: number;
  headline: string;
  transcript: string;
  reviewed: boolean;
  fair: boolean | null;
};

export type AiPayload = {
  range: RangeKey;
  kpis: {
    takesToday: number;
    costToday: number;
    costPerMember: number;
    revenuePerMember: number;
    activeMembers: number;
  };
  settings: {
    rules: string;
    model: string;
  };
  days: string[];
  costSeries: Array<{ stt: number; ai: number; tts: number }>;
  rangeTotals: { stt: number; ai: number; tts: number };
  reviews: FairnessRow[];
};

export async function getAiData(
  range: RangeKey = "30d",
): Promise<AiPayload> {
  const admin = createAdminClient();
  const now = new Date();
  const [statsResult, metricsResult, settingsResult, reviewsResult] =
    await Promise.all([
      admin.from("overview_stats").select("*").eq("id", 1).maybeSingle(),
      admin
        .from("daily_metrics")
        .select("*")
        .gte("day", rangeStartDay(range, now))
        .lte("day", now.toISOString().slice(0, 10))
        .order("day", { ascending: true }),
      admin.from("app_settings").select("rules_version, scoring_model").eq("id", 1).maybeSingle(),
      admin
        .from("fairness_reviews")
        .select("*")
        .order("created_at", { ascending: true }),
    ]);
  const queryError = [
    statsResult.error,
    metricsResult.error,
    settingsResult.error,
    reviewsResult.error,
  ].find(Boolean);
  if (queryError) throw queryError;

  const row = (statsResult.data ?? {
    active_members: 0,
    monthly_members: 0,
    yearly_members: 0,
  }) as OverviewStatsRow;
  const days = (metricsResult.data ?? []) as DailyMetric[];
  const today = now.toISOString().slice(0, 10);
  const todaysMetric = days.find((metric) => metric.day === today);
  const costToday = todaysMetric
    ? Number(todaysMetric.cost_stt) +
      Number(todaysMetric.cost_ai) +
      Number(todaysMetric.cost_tts)
    : 0;
  const rangeCost = days.reduce(
    (sum, d) =>
      sum + Number(d.cost_stt) + Number(d.cost_ai) + Number(d.cost_tts),
    0,
  );
  const active = Math.max(1, row.active_members);
  const mrr = mrrFromCounts(row.monthly_members, row.yearly_members);

  return {
    range,
    kpis: {
      takesToday: todaysMetric?.takes ?? 0,
      costToday: +costToday.toFixed(2),
      costPerMember: +(rangeCost / active).toFixed(2),
      revenuePerMember: +(mrr / active).toFixed(2),
      activeMembers: row.active_members,
    },
    settings: {
      rules: settingsResult.data?.rules_version ?? "—",
      model: settingsResult.data?.scoring_model ?? "—",
    },
    days: days.map((d) => d.day),
    costSeries: days.map((d) => ({
      stt: Number(d.cost_stt),
      ai: Number(d.cost_ai),
      tts: Number(d.cost_tts),
    })),
    rangeTotals: {
      stt: +days.reduce((s, d) => s + Number(d.cost_stt), 0).toFixed(2),
      ai: +days.reduce((s, d) => s + Number(d.cost_ai), 0).toFixed(2),
      tts: +days.reduce((s, d) => s + Number(d.cost_tts), 0).toFixed(2),
    },
    reviews: (reviewsResult.data ?? []) as FairnessRow[],
  };
}

export async function markFairnessReview(
  id: string,
  fair: boolean,
) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("fairness_reviews")
    .update({ reviewed: true, fair })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data as FairnessRow | null;
}
