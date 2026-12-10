import { C } from "@/lib/colors";
import type { RangeKey } from "@/components/ui/range-selector";
import { rangeStartDay } from "@/lib/data/range";
import { isExcludedAppUser, listAppAuthUsers } from "@/lib/data/app-users";
import { createAppClient } from "@/lib/supabase/app";
import type { PromptRow } from "@/lib/types";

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

type ProfileRow = { id: string };
type GoalRow = { user_id: string; goal_name: string; sort_order: number };
type TakeRow = {
  user_id: string;
  recorded_at: string;
  scores: Record<string, unknown> | null;
};
type TakeDateRow = { user_id: string; recorded_at: string };

const PAGE_SIZE = 1000;
const DAY_MS = 86_400_000;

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

function scoreValues(scores: TakeRow["scores"]) {
  if (!scores) return [];
  return Object.values(scores).filter(
    (score): score is number =>
      typeof score === "number" && Number.isFinite(score),
  );
}

function buildDays(start: Date, now: Date) {
  const days: string[] = [];
  const cursor = new Date(start);
  const end = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  while (cursor <= end) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

function getCurrentStreak(days: Set<string>, now: Date) {
  const cursor = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  if (!days.has(cursor.toISOString().slice(0, 10))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  let streak = 0;
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

async function loadProfiles(app: ReturnType<typeof createAppClient>) {
  const profiles: ProfileRow[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await app
      .from("profiles")
      .select("id")
      .order("id", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;

    const page = (data ?? []) as ProfileRow[];
    profiles.push(...page);
    if (page.length < PAGE_SIZE) break;
  }
  return profiles;
}

async function loadTakes(
  app: ReturnType<typeof createAppClient>,
  start: Date,
  end: Date,
) {
  const takes: TakeRow[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await app
      .from("takes")
      .select("id, user_id, recorded_at, scores")
      .gte("recorded_at", start.toISOString())
      .lte("recorded_at", end.toISOString())
      .order("recorded_at", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;

    const page = (data ?? []) as TakeRow[];
    takes.push(...page);
    if (page.length < PAGE_SIZE) break;
  }
  return takes;
}

async function loadTakeDates(app: ReturnType<typeof createAppClient>) {
  const takes: TakeDateRow[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await app
      .from("takes")
      .select("id, user_id, recorded_at")
      .order("recorded_at", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;

    const page = (data ?? []) as TakeDateRow[];
    takes.push(...page);
    if (page.length < PAGE_SIZE) break;
  }
  return takes;
}

export async function getUsageData(
  range: RangeKey = "30d",
): Promise<UsagePayload> {
  const app = createAppClient();
  const now = new Date();
  const start = new Date(`${rangeStartDay(range, now)}T00:00:00.000Z`);
  const todayStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const weekStart = new Date(todayStart.getTime() - 6 * DAY_MS);

  const [profiles, users, goalResult, promptsResult, usageResult, takes, allTakeDates] =
    await Promise.all([
      loadProfiles(app),
      listAppAuthUsers(app),
      app
        .from("user_goals")
        .select("user_id, goal_name, sort_order")
        .order("sort_order", { ascending: true }),
      app.from("prompts").select("*"),
      app.from("prompt_usage_counts").select("prompt_id, uses"),
      loadTakes(app, start, now),
      loadTakeDates(app),
    ]);

  if (goalResult.error) throw goalResult.error;
  if (promptsResult.error) throw promptsResult.error;
  if (usageResult.error) throw usageResult.error;

  const excludedIds = new Set(
    users.filter(isExcludedAppUser).map((user) => user.id),
  );
  const memberIds = new Set(
    profiles
      .map((profile) => profile.id)
      .filter((id) => !excludedIds.has(id)),
  );
  const members = [...memberIds];
  const recentTakes = takes.filter((take) => memberIds.has(take.user_id));

  const days = buildDays(start, now);
  const dayStats = new Map(
    days.map((day) => [day, { takes: 0, scores: [] as number[] }]),
  );
  for (const take of recentTakes) {
    const day = take.recorded_at.slice(0, 10);
    const stats = dayStats.get(day);
    if (!stats) continue;
    stats.takes += 1;
    stats.scores.push(...scoreValues(take.scores));
  }

  const takesToday = recentTakes.filter(
    (take) => new Date(take.recorded_at) >= todayStart,
  );
  const dau = new Set(takesToday.map((take) => take.user_id)).size;
  const wau = new Set(
    allTakeDates
      .filter(
        (take) =>
          memberIds.has(take.user_id) &&
          new Date(take.recorded_at) >= weekStart &&
          new Date(take.recorded_at) <= now,
      )
      .map((take) => take.user_id),
  ).size;

  const streakDays = new Map<string, Set<string>>();
  for (const take of allTakeDates) {
    if (!memberIds.has(take.user_id)) continue;
    const daysForMember = streakDays.get(take.user_id) ?? new Set<string>();
    daysForMember.add(take.recorded_at.slice(0, 10));
    streakDays.set(take.user_id, daysForMember);
  }
  const streaks = members.map((id) =>
    getCurrentStreak(streakDays.get(id) ?? new Set(), now),
  );
  const avgStreak = streaks.length
    ? +(
        streaks.reduce((total, streak) => total + streak, 0) / streaks.length
      ).toFixed(1)
    : 0;

  const goalByUser = new Map<string, string>();
  for (const row of (goalResult.data ?? []) as GoalRow[]) {
    if (memberIds.has(row.user_id) && !goalByUser.has(row.user_id)) {
      goalByUser.set(row.user_id, row.goal_name);
    }
  }
  const goalCounts = new Map<string, number>();
  for (const goal of goalByUser.values()) {
    goalCounts.set(goal, (goalCounts.get(goal) ?? 0) + 1);
  }
  const goals = [...goalCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 9)
    .map(([goal, count], index) => ({
      goal,
      pct: members.length ? Math.round((count / members.length) * 100) : 0,
      color: GOAL_COLORS[index % GOAL_COLORS.length],
    }));

  const usesByPrompt = new Map(
    (usageResult.data ?? []).map((row) => [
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
      activeMembers: members.length,
      dau,
      wau,
      takesToday: takesToday.length,
      avgStreak,
      bestStreak: streaks.length ? Math.max(...streaks) : 0,
    },
    days,
    takeSeries: days.map((day) => dayStats.get(day)?.takes ?? 0),
    avgScoreSeries: days.map((day) => {
      const scores = dayStats.get(day)?.scores ?? [];
      return scores.length
        ? scores.reduce((total, score) => total + score, 0) / scores.length
        : 0;
    }),
    goals,
    mostPrompts,
    leastPrompts,
  };
}
