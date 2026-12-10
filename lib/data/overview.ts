import type { RangeKey } from "@/components/ui/range-selector";
import { rangeStartDay } from "@/lib/data/range";
import { arrFromMrr, mrrFromCounts, PRICING } from "@/lib/pricing";
import { createAppClient } from "@/lib/supabase/app";
import { isExcludedAppUser, listAppAuthUsers } from "@/lib/data/app-users";

export type OverviewPayload = {
  range: RangeKey;
  pricing: typeof PRICING;
  kpis: {
    members: number;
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
    collectedToday: number;
  };
  stores: { apple: number; google: number; web: number; other: number };
};

type ProfileRow = {
  id: string;
  created_at: string;
};

type SubscriptionRow = {
  user_id: string;
  plan: string;
  status: string;
  provider: string;
  trial_ends_at: string | null;
  current_period_start: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
};

type TakeRow = {
  user_id: string;
  scores: Record<string, unknown> | null;
};

type TransactionRow = {
  amount_cents: number;
  currency: string;
  status: string;
  created_at: string;
};

const PAGE_SIZE = 1000;
const DAY_MS = 86_400_000;

async function loadProfiles(app: ReturnType<typeof createAppClient>) {
  const profiles: ProfileRow[] = [];

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await app
      .from("profiles")
      .select("id, created_at")
      .order("created_at", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;

    const page = (data ?? []) as ProfileRow[];
    profiles.push(...page);
    if (page.length < PAGE_SIZE) break;
  }

  return profiles;
}

async function loadSubscriptions(app: ReturnType<typeof createAppClient>) {
  const subscriptions: SubscriptionRow[] = [];

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await app
      .from("subscriptions")
      .select(
        "user_id, plan, status, provider, trial_ends_at, current_period_start, cancel_at_period_end, created_at, updated_at",
      )
      .order("created_at", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;

    const page = (data ?? []) as SubscriptionRow[];
    subscriptions.push(...page);
    if (page.length < PAGE_SIZE) break;
  }

  return subscriptions;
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
      .select("user_id, scores")
      .gte("recorded_at", start.toISOString())
      .lte("recorded_at", end.toISOString())
      .order("recorded_at", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;

    const page = (data ?? []) as TakeRow[];
    takes.push(...page);
    if (page.length < PAGE_SIZE) break;
  }

  return takes;
}

async function loadTransactionsToday(
  app: ReturnType<typeof createAppClient>,
  start: Date,
  end: Date,
) {
  const transactions: TransactionRow[] = [];

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await app
      .from("transactions")
      .select("amount_cents, currency, status, created_at")
      .gte("created_at", start.toISOString())
      .lte("created_at", end.toISOString())
      .order("created_at", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;

    const page = (data ?? []) as TransactionRow[];
    transactions.push(...page);
    if (page.length < PAGE_SIZE) break;
  }

  return transactions;
}

function isInWindow(value: string | null, start: Date, end: Date) {
  if (!value) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && time >= start.getTime() && time <= end.getTime();
}

function isCancelled(status: string) {
  return status === "canceled" || status === "cancelled" || status === "expired";
}

function isTrial(subscription: SubscriptionRow, now: Date) {
  return (
    subscription.status === "active" &&
    subscription.trial_ends_at !== null &&
    Date.parse(subscription.trial_ends_at) > now.getTime()
  );
}

function isPaying(subscription: SubscriptionRow, now: Date) {
  return subscription.status === "active" && !isTrial(subscription, now);
}

function becamePayingAt(subscription: SubscriptionRow, now: Date) {
  if (!isPaying(subscription, now)) return null;
  const date = subscription.trial_ends_at
    ? new Date(subscription.trial_ends_at)
    : new Date(subscription.current_period_start ?? subscription.created_at);
  return Number.isFinite(date.getTime()) ? date : null;
}

function scoreValues(scores: TakeRow["scores"]) {
  if (!scores) return [];
  return Object.values(scores).filter(
    (score): score is number =>
      typeof score === "number" && Number.isFinite(score),
  );
}

export async function getOverviewStats(
  range: RangeKey = "30d",
): Promise<OverviewPayload> {
  const app = createAppClient();
  const now = new Date();
  const start = new Date(`${rangeStartDay(range, now)}T00:00:00.000Z`);
  const todayStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const weekStart = new Date(todayStart.getTime() - 6 * DAY_MS);

  const [profiles, users, subscriptions, takes, transactions] =
    await Promise.all([
      loadProfiles(app),
      listAppAuthUsers(app),
      loadSubscriptions(app),
      loadTakes(app, start, now),
      loadTransactionsToday(app, todayStart, now),
    ]);

  const excludedIds = new Set(
    users.filter(isExcludedAppUser).map((user) => user.id),
  );
  const members = profiles.filter((profile) => !excludedIds.has(profile.id));
  const memberIds = new Set(members.map((profile) => profile.id));
  const memberSubscriptions = subscriptions.filter((subscription) =>
    memberIds.has(subscription.user_id),
  );
  const activeTrials = memberSubscriptions.filter((subscription) =>
    isTrial(subscription, now),
  );
  const payingSubscriptions = memberSubscriptions.filter((subscription) =>
    isPaying(subscription, now),
  );
  const monthly = payingSubscriptions.filter(
    (subscription) => subscription.plan === "month" || subscription.plan === "monthly",
  ).length;
  const yearly = payingSubscriptions.filter(
    (subscription) => subscription.plan === "year" || subscription.plan === "yearly",
  ).length;
  const mrr = mrrFromCounts(monthly, yearly);

  const stores = { apple: 0, google: 0, web: 0, other: 0 };
  for (const subscription of memberSubscriptions) {
    if (subscription.status !== "active") continue;
    if (subscription.provider === "apple") stores.apple += 1;
    else if (subscription.provider === "google") stores.google += 1;
    else if (
      subscription.provider === "stripe" ||
      subscription.provider === "web"
    ) {
      stores.web += 1;
    } else {
      stores.other += 1;
    }
  }

  const convertedTrials = memberSubscriptions.filter(
    (subscription) =>
      subscription.trial_ends_at !== null &&
      isPaying(subscription, now) &&
      isInWindow(subscription.trial_ends_at, start, now),
  ).length;
  const canceledInTrial = memberSubscriptions.filter((subscription) => {
    if (!subscription.trial_ends_at || !isCancelled(subscription.status)) {
      return false;
    }
    const canceledAt = Date.parse(subscription.updated_at);
    return (
      isInWindow(subscription.updated_at, start, now) &&
      canceledAt <= Date.parse(subscription.trial_ends_at)
    );
  }).length;
  const completedTrials = convertedTrials + canceledInTrial;
  const conversionPct = completedTrials
    ? Math.round((convertedTrials / completedTrials) * 100)
    : 0;

  const canceledWeek = memberSubscriptions.filter(
    (subscription) =>
      (isCancelled(subscription.status) ||
        subscription.cancel_at_period_end) &&
      isInWindow(subscription.updated_at, weekStart, now),
  ).length;
  const payingInRange = memberSubscriptions.filter((subscription) => {
    const paidAt = becamePayingAt(subscription, now);
    return paidAt !== null && paidAt >= start && paidAt <= now;
  }).length;
  const newRegs = members.filter((profile) =>
    isInWindow(profile.created_at, weekStart, now),
  ).length;

  const scoredTakes = takes.filter(
    (take) => memberIds.has(take.user_id) && scoreValues(take.scores).length > 0,
  );
  const scores = scoredTakes.flatMap((take) => scoreValues(take.scores));
  const avgScore = scores.length
    ? Math.round(
        (scores.reduce((total, score) => total + score, 0) / scores.length) * 10,
      ) / 10
    : null;
  const collectedToday =
    transactions
      .filter(
        (transaction) =>
          transaction.status === "succeeded" &&
          transaction.currency.toLowerCase() === "gbp",
      )
      .reduce(
        (total, transaction) => total + Number(transaction.amount_cents),
        0,
      ) / 100;

  return {
    range,
    pricing: PRICING,
    kpis: {
      members: members.length,
      mrr,
      arr: arrFromMrr(mrr),
      trial: activeTrials.length,
      avgScore,
      payingInRange,
      monthly,
      yearly,
      newRegs,
      conversionPct,
      canceledWeek,
      collectedToday: +collectedToday.toFixed(2),
    },
    stores,
  };
}
