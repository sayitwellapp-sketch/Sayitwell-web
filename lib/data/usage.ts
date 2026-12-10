import { C } from "@/lib/colors";
import type { RangeKey } from "@/components/ui/range-selector";
import { createAdminClient } from "@/lib/supabase/admin";
import { createAppClient } from "@/lib/supabase/app";
import { rangeStartDay } from "@/lib/data/range";
import type { DailyMetric, OverviewStatsRow, PromptRow } from "@/lib/types";

export type UsagePayload = {
  range: RangeKey;
  kpis: {
    activeMembers: number;
    dau: number;
    wau: number;
    takesToday: number;
    avgStreak: number;
    bestStreak: number;
  };
  days: string[];
  takeSeries: number[];
  avgScoreSeries: number[];
  goals: Array<{ goal: string; pct: number; color: string }>;
  mostPrompts: PromptRow[];
  leastPrompts: PromptRow[];
};

const GOAL_COLORS = [
  C.blue,
  C.amber,
  C.purple,
  C.sky,
  C.orange,
  C.coral,
  C.teal,
  C.green,
  "#8D9AB0",
];

export async function getUsageData(
  range: RangeKey = "30d",
): Promise<UsagePayload> {
  const admin = createAdminClient();
  const app = createAppClient();
  const now = new Date();
  const [
    statsResult,
    metricsResult,
    membersResult,
    promptsResult,
    promptUsageResult,
    takeActivity,
  ] = await Promise.all([
    admin.from("overview_stats").select("*").eq("id", 1).maybeSingle(),
    admin
      .from("daily_metrics")
      .select("*")
      .gte("day", rangeStartDay(range, now))
      .lte("day", now.toISOString().slice(0, 10))
      .order("day", { ascending: true }),
    admin
      .from("members")
      .select("id, main_goal, streak, is_test"),
    app.from("prompts").select("*"),
    app.from("prompt_usage_counts").select("prompt_id, uses"),
    loadRecentTakeActivity(app, now),
  ]);
  const queryError = [
    statsResult.error,
    metricsResult.error,
    membersResult.error,
    promptsResult.error,
    promptUsageResult.error,
  ].find(Boolean);
  if (queryError) throw queryError;

  const row = (statsResult.data ?? { active_members: 0 }) as OverviewStatsRow;
  const days = (metricsResult.data ?? []) as DailyMetric[];
  const members = membersResult.data ?? [];
  const testIds = new Set(
    members.filter((member) => member.is_test).map((member) => member.id),
  );
  const memberRows = members.filter((member) => !member.is_test);
  const recentTakes = takeActivity.filter((take) => !testIds.has(take.user_id));
  const todayStart = new Date(now);
  todayStart.setUTCHours(0, 0, 0, 0);
  const dau = new Set(
    recentTakes
      .filter((take) => new Date(take.recorded_at) >= todayStart)
      .map((take) => take.user_id),
  ).size;
  const wau = new Set(recentTakes.map((take) => take.user_id)).size;
  const takesToday = recentTakes.filter(
    (take) => new Date(take.recorded_at) >= todayStart,
  ).length;
  const streaks = memberRows.map((m) => Number(m.streak ?? 0));
  const avgStreak = streaks.length
    ? +(streaks.reduce((a, b) => a + b, 0) / streaks.length).toFixed(1)
    : 0;
  const bestStreak = streaks.length ? Math.max(...streaks) : 0;

  const goalCounts = new Map<string, number>();
  for (const m of memberRows) {
    const g = (m.main_goal as string | null) ?? "Other";
    goalCounts.set(g, (goalCounts.get(g) ?? 0) + 1);
  }
  const totalGoals = Math.max(1, memberRows.length);
  const goals = [...goalCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 9)
    .map(([goal, count], i) => ({
      goal,
      pct: Math.round((count / totalGoals) * 100),
      color: GOAL_COLORS[i % GOAL_COLORS.length],
    }));

  const usesByPrompt = new Map(
    (promptUsageResult.data ?? []).map((row) => [
      row.prompt_id as string,
      Number(row.uses),
    ]),
  );
  const promptList = ((promptsResult.data ?? []) as PromptRow[]).map((prompt) => ({
    ...prompt,
    uses: usesByPrompt.get(prompt.id) ?? 0,
  }));
  const mostPrompts = [...promptList].sort((a, b) => b.uses - a.uses).slice(0, 5);
  const leastPrompts = [...promptList].sort((a, b) => a.uses - b.uses).slice(0, 5);

  return {
    range,
    kpis: {
      activeMembers: row.active_members,
      dau,
      wau,
      takesToday,
      avgStreak,
      bestStreak,
    },
    days: days.map((d) => d.day),
    takeSeries: days.map((d) => d.takes),
    avgScoreSeries: days.map((d) => Number(d.avg_score)),
    goals,
    mostPrompts,
    leastPrompts,
  };
}

async function loadRecentTakeActivity(
  app: ReturnType<typeof createAppClient>,
  now: Date,
) {
  const from = new Date(now);
  from.setUTCHours(0, 0, 0, 0);
  from.setUTCDate(from.getUTCDate() - 6);
  const takes: Array<{ user_id: string; recorded_at: string }> = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await app
      .from("takes")
      .select("user_id, recorded_at")
      .gte("recorded_at", from.toISOString())
      .order("recorded_at", { ascending: true })
      .range(offset, offset + 999);
    if (error) throw error;
    takes.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return takes;
}
