import { createAppClient } from "@/lib/supabase/app";
import { isAdminAppUser, listAppAuthUsers } from "@/lib/data/app-users";
import { relativeLastSeen } from "@/lib/labels";
import type {
  MemberPlan,
  MemberRow,
  Paginated,
  StoreSource,
} from "@/lib/types";

export type MemberFilters = {
  q?: string;
  plan?: MemberPlan;
  store?: StoreSource;
  test?: "include" | "exclude" | "only";
  page?: number;
  pageSize?: number;
};

export type MembersPageData = {
  members: Paginated<MemberRow>;
};

type ProfileRow = {
  id: string;
  display_name: string | null;
  created_at: string;
};

type SubscriptionRow = {
  id: string;
  user_id: string;
  plan: string;
  status: string;
  provider: string;
  trial_ends_at: string | null;
  updated_at: string;
};

type GoalRow = {
  user_id: string;
  goal_name: string;
  sort_order: number;
};

type TakeRow = {
  id: string;
  user_id: string;
  recorded_at: string;
  scores: Record<string, unknown> | null;
};

type TakeStats = {
  count: number;
  latest: string | null;
  latestScore: number | null;
  days: Set<string>;
};

const PAGE_SIZE = 1000;
const BATCH_SIZE = 100;

function isMonthly(plan: string) {
  return plan === "month" || plan === "monthly";
}

function isYearly(plan: string) {
  return plan === "year" || plan === "yearly";
}

function storeFromProvider(provider: string): StoreSource {
  if (provider === "apple") return "apple";
  if (provider === "google") return "google";
  return "web";
}

function planFromSubscription(
  subscription: SubscriptionRow | undefined,
  now: number,
): MemberPlan {
  if (!subscription || subscription.status !== "active") return "lapsed";
  if (
    subscription.trial_ends_at &&
    Date.parse(subscription.trial_ends_at) > now
  ) {
    return "trial";
  }
  if (isMonthly(subscription.plan)) return "monthly";
  if (isYearly(subscription.plan)) return "yearly";
  return "lapsed";
}

function scoreValues(scores: TakeRow["scores"]) {
  if (!scores) return [];
  return Object.values(scores).filter(
    (score): score is number =>
      typeof score === "number" && Number.isFinite(score),
  );
}

function scoreAverage(scores: TakeRow["scores"]) {
  const values = scoreValues(scores);
  if (!values.length) return null;
  return (
    Math.round(
      (values.reduce((total, score) => total + score, 0) / values.length) * 10,
    ) / 10
  );
}

function currentStreak(days: Set<string>, now: Date) {
  const cursor = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const today = cursor.toISOString().slice(0, 10);
  if (!days.has(today)) cursor.setUTCDate(cursor.getUTCDate() - 1);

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
      .select("id, display_name, created_at")
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;

    const page = (data ?? []) as ProfileRow[];
    profiles.push(...page);
    if (page.length < PAGE_SIZE) break;
  }

  return profiles;
}

export async function listMembers(
  filters: MemberFilters = {},
): Promise<Paginated<MemberRow>> {
  const app = createAppClient();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, filters.pageSize ?? 50));
  const [profiles, users] = await Promise.all([
    loadProfiles(app),
    listAppAuthUsers(app),
  ]);
  const usersById = new Map(users.map((user) => [user.id, user]));
  const memberProfiles = profiles.filter((profile) => {
    const user = usersById.get(profile.id);
    return user && !isAdminAppUser(user);
  });

  const subscriptions = new Map<string, SubscriptionRow>();
  const goals = new Map<string, string>();
  const takeStats = new Map<string, TakeStats>();
  const now = new Date();

  for (let offset = 0; offset < memberProfiles.length; offset += BATCH_SIZE) {
    const ids = memberProfiles
      .slice(offset, offset + BATCH_SIZE)
      .map((profile) => profile.id);
    const [subscriptionRows, goalRows, takeRows] = await Promise.all([
      app
        .from("subscriptions")
        .select("id, user_id, plan, status, provider, trial_ends_at, updated_at")
        .in("user_id", ids)
        .order("updated_at", { ascending: false })
        .order("id", { ascending: false }),
      app
        .from("user_goals")
        .select("user_id, goal_name, sort_order")
        .in("user_id", ids)
        .order("sort_order", { ascending: true })
        .order("user_id", { ascending: true })
        .order("goal_name", { ascending: true }),
      loadTakesForUsers(app, ids),
    ]);

    if (subscriptionRows.error) throw subscriptionRows.error;
    if (goalRows.error) throw goalRows.error;

    for (const row of (subscriptionRows.data ?? []) as SubscriptionRow[]) {
      if (!subscriptions.has(row.user_id)) subscriptions.set(row.user_id, row);
    }
    for (const row of (goalRows.data ?? []) as GoalRow[]) {
      if (!goals.has(row.user_id)) goals.set(row.user_id, row.goal_name);
    }
    for (const row of takeRows) {
      const stats = takeStats.get(row.user_id) ?? {
        count: 0,
        latest: null,
        latestScore: null,
        days: new Set<string>(),
      };
      stats.count += 1;
      if (!stats.latest || row.recorded_at > stats.latest) {
        stats.latest = row.recorded_at;
        stats.latestScore = scoreAverage(row.scores);
      }
      stats.days.add(row.recorded_at.slice(0, 10));
      takeStats.set(row.user_id, stats);
    }
  }

  let members: MemberRow[] = memberProfiles.map((profile) => {
    const user = usersById.get(profile.id);
    if (!user) throw new Error(`Missing Auth user for profile ${profile.id}`);

    const stats = takeStats.get(profile.id);
    const userMetadata = user.user_metadata;
    const metadataName =
      typeof userMetadata.display_name === "string"
        ? userMetadata.display_name
        : typeof userMetadata.full_name === "string"
          ? userMetadata.full_name
          : "";
    const subscription = subscriptions.get(profile.id);

    return {
      id: profile.id,
      external_id: null,
      full_name: profile.display_name || metadataName || "Member",
      email: user.email ?? "",
      plan: planFromSubscription(subscriptions.get(profile.id), now.getTime()),
      store: subscription ? storeFromProvider(subscription.provider) : null,
      main_goal: goals.get(profile.id) ?? null,
      takes: stats?.count ?? 0,
      streak: stats ? currentStreak(stats.days, now) : 0,
      score: stats?.latestScore ?? null,
      last_active: stats?.latest ? relativeLastSeen(stats.latest) : null,
      joined_at: profile.created_at,
      is_test: user.app_metadata.is_test === true,
      created_at: profile.created_at,
    };
  });

  const testMode = filters.test ?? "exclude";
  if (testMode === "exclude") {
    members = members.filter((member) => !member.is_test);
  }
  if (testMode === "only") {
    members = members.filter((member) => member.is_test);
  }
  if (filters.plan) {
    members = members.filter((member) => member.plan === filters.plan);
  }
  if (filters.store) {
    members = members.filter((member) => member.store === filters.store);
  }
  if (filters.q?.trim()) {
    const query = filters.q.trim().toLowerCase();
    members = members.filter(
      (member) =>
        member.full_name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query),
    );
  }

  const total = members.length;
  const from = (page - 1) * pageSize;
  return {
    items: members.slice(from, from + pageSize),
    page,
    pageSize,
    total,
  };
}

async function loadTakesForUsers(
  app: ReturnType<typeof createAppClient>,
  userIds: string[],
) {
  const takes: TakeRow[] = [];

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await app
      .from("takes")
      .select("id, user_id, recorded_at, scores")
      .in("user_id", userIds)
      .order("recorded_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;

    const page = (data ?? []) as TakeRow[];
    takes.push(...page);
    if (page.length < PAGE_SIZE) break;
  }

  return takes;
}

export async function getMembersPageData(
  filters: MemberFilters = {},
): Promise<MembersPageData> {
  return { members: await listMembers(filters) };
}

export async function setMemberTestFlag(memberId: string, isTest: boolean) {
  const app = createAppClient();
  const { data, error } = await app.auth.admin.getUserById(memberId);
  if (error) throw error;

  const { error: updateError } = await app.auth.admin.updateUserById(memberId, {
    app_metadata: { ...data.user.app_metadata, is_test: isTest },
  });
  if (updateError) throw updateError;

  return { id: memberId, is_test: isTest };
}
