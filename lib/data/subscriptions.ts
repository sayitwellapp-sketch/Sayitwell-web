import type { RangeKey } from "@/components/ui/range-selector";
import { arrFromMrr, mrrFromCounts, PRICING } from "@/lib/pricing";
import { listAppAuthUsers } from "@/lib/data/app-users";
import { createAppClient } from "@/lib/supabase/app";
import type { StoreSource } from "@/lib/types";

export type SubscriptionRow = {
  id: string;
  user_id: string;
  plan: string;
  status: string;
  provider: string;
  stripe_subscription_id: string | null;
  stripe_price_id: string | null;
  trial_ends_at: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  created_at: string;
  updated_at: string;
};

export type SubscriptionsPayload = {
  pricing: typeof PRICING;
  range: RangeKey;
  kpis: {
    mrr: number;
    arr: number;
    monthly: number;
    yearly: number;
    trial: number;
    cancelWeek: number;
    conversionPct: number;
  };
  stores: { apple: number; google: number; web: number };
  days: string[];
  newPayingBars: Array<[number, number]>;
  trialsEnding: Array<{
    id: string;
    full_name: string;
    email: string;
    store: StoreSource;
    takes: number;
    planAfter: "month" | "year";
  }>;
  funnel: {
    started: number;
    still: number;
    becamePaying: number;
    cancelledInTrial: number;
  };
  churn: {
    cancellations: number;
    cancelPct: number;
  };
};

const DAY_MS = 86_400_000;
const PAGE_SIZE = 1000;

async function loadSubscriptions(app: ReturnType<typeof createAppClient>) {
  const subscriptions: SubscriptionRow[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await app
      .from("subscriptions")
      .select(
        "id, user_id, plan, status, provider, stripe_subscription_id, stripe_price_id, trial_ends_at, current_period_start, current_period_end, cancel_at_period_end, created_at, updated_at",
      )
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;

    const page = (data ?? []) as SubscriptionRow[];
    subscriptions.push(...page);
    if (page.length < PAGE_SIZE) break;
  }
  return subscriptions;
}

function rangeStart(range: RangeKey, now: Date): Date {
  const d = new Date(now);
  if (range === "7d") d.setUTCDate(d.getUTCDate() - 6);
  else if (range === "30d") d.setUTCDate(d.getUTCDate() - 29);
  else if (range === "90d") d.setUTCDate(d.getUTCDate() - 89);
  else d.setUTCFullYear(d.getUTCFullYear() - 1);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

function eachUtcDay(from: Date, to: Date): string[] {
  const days: string[] = [];
  const cursor = new Date(from);
  cursor.setUTCHours(0, 0, 0, 0);
  const end = new Date(to);
  end.setUTCHours(0, 0, 0, 0);
  while (cursor <= end) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

function dayKey(iso: string | Date): string {
  return new Date(iso).toISOString().slice(0, 10);
}

function inWindow(iso: string | null | undefined, from: Date, to: Date) {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return t >= from.getTime() && t <= to.getTime();
}

function isMonthlyPlan(plan: string) {
  return plan === "month" || plan === "monthly";
}

function isYearlyPlan(plan: string) {
  return plan === "year" || plan === "yearly";
}

function storeFromProvider(provider: string): StoreSource {
  if (provider === "apple") return "apple";
  if (provider === "google") return "google";
  return "web";
}

function isCancelledStatus(status: string) {
  return status === "canceled" || status === "cancelled" || status === "expired";
}

function isInTrial(sub: SubscriptionRow, now: Date) {
  if (sub.status !== "active") return false;
  if (!sub.trial_ends_at) return false;
  return new Date(sub.trial_ends_at).getTime() > now.getTime();
}

function isPaying(sub: SubscriptionRow, now: Date) {
  if (sub.status !== "active") return false;
  return !isInTrial(sub, now);
}

/** Approximate moment the member became a paying subscriber. */
function becamePayingAt(sub: SubscriptionRow): Date | null {
  if (sub.status !== "active") return null;
  if (sub.trial_ends_at) {
    const end = new Date(sub.trial_ends_at);
    if (end.getTime() > Date.now()) return null;
    return end;
  }
  if (sub.current_period_start) return new Date(sub.current_period_start);
  return new Date(sub.created_at);
}

function emptyPayload(range: RangeKey): SubscriptionsPayload {
  return {
    pricing: PRICING,
    range,
    kpis: {
      mrr: 0,
      arr: 0,
      monthly: 0,
      yearly: 0,
      trial: 0,
      cancelWeek: 0,
      conversionPct: 0,
    },
    stores: { apple: 0, google: 0, web: 0 },
    days: [],
    newPayingBars: [],
    trialsEnding: [],
    funnel: { started: 0, still: 0, becamePaying: 0, cancelledInTrial: 0 },
    churn: { cancellations: 0, cancelPct: 0 },
  };
}

export async function getSubscriptionsData(
  range: RangeKey = "30d",
): Promise<SubscriptionsPayload> {
  const app = createAppClient();
  const now = new Date();
  const from = rangeStart(range, now);
  const weekFrom = new Date(now.getTime() - 6 * DAY_MS);
  weekFrom.setUTCHours(0, 0, 0, 0);
  const monthFrom = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  );
  const todayKey = dayKey(now);

  const subs = await loadSubscriptions(app);
  if (subs.length === 0) return emptyPayload(range);

  const monthly = subs.filter(
    (s) => isPaying(s, now) && isMonthlyPlan(s.plan),
  ).length;
  const yearly = subs.filter(
    (s) => isPaying(s, now) && isYearlyPlan(s.plan),
  ).length;
  const trial = subs.filter((s) => isInTrial(s, now)).length;
  const activeMembers = monthly + yearly + trial;
  const mrr = mrrFromCounts(monthly, yearly);

  const stores = { apple: 0, google: 0, web: 0 };
  for (const s of subs) {
    if (s.status !== "active") continue;
    stores[storeFromProvider(s.provider)] += 1;
  }

  const trialsStarted = subs.filter(
    (s) => s.trial_ends_at != null && inWindow(s.created_at, from, now),
  );
  const still = trial;
  const becamePaying = subs.filter((s) => {
    if (!s.trial_ends_at) return false;
    if (!isPaying(s, now)) return false;
    return inWindow(s.trial_ends_at, from, now);
  }).length;
  const cancelledInTrial = subs.filter((s) => {
    if (!s.trial_ends_at) return false;
    if (!isCancelledStatus(s.status)) return false;
    const cancelledAt = s.updated_at;
    if (!inWindow(cancelledAt, from, now)) return false;
    return new Date(cancelledAt).getTime() <= new Date(s.trial_ends_at).getTime();
  }).length;
  const started = Math.max(
    trialsStarted.length,
    still + becamePaying + cancelledInTrial,
  );
  const finished = becamePaying + cancelledInTrial;
  const conversionPct = finished
    ? Math.round((becamePaying / finished) * 100)
    : 0;

  const cancellations = subs.filter((s) => {
    if (s.cancel_at_period_end && inWindow(s.updated_at, monthFrom, now)) {
      return true;
    }
    return isCancelledStatus(s.status) && inWindow(s.updated_at, monthFrom, now);
  }).length;

  const cancelWeek = subs.filter((s) => {
    if (s.cancel_at_period_end && inWindow(s.updated_at, weekFrom, now)) {
      return true;
    }
    return isCancelledStatus(s.status) && inWindow(s.updated_at, weekFrom, now);
  }).length;

  const days = eachUtcDay(from, now);
  const newPayingBars: Array<[number, number]> = days.map(() => [0, 0]);
  const dayIndex = new Map(days.map((d, i) => [d, i]));
  for (const s of subs) {
    const when = becamePayingAt(s);
    if (!when) continue;
    const idx = dayIndex.get(dayKey(when));
    if (idx == null) continue;
    if (isMonthlyPlan(s.plan)) newPayingBars[idx][0] += 1;
    else if (isYearlyPlan(s.plan)) newPayingBars[idx][1] += 1;
  }

  const endingToday = subs.filter(
    (s) =>
      s.status === "active" &&
      s.trial_ends_at != null &&
      dayKey(s.trial_ends_at) === todayKey,
  );

  const trialsEnding: SubscriptionsPayload["trialsEnding"] = [];
  if (endingToday.length > 0) {
    const userIds = [...new Set(endingToday.map((s) => s.user_id))];
    const [{ data: profiles, error: profilesError }, users, takeCounts] =
      await Promise.all([
        app.from("profiles").select("id, display_name").in("id", userIds),
        listAppAuthUsers(app),
        countTakesInTrial(app, endingToday),
      ]);
    if (profilesError) throw profilesError;
    const emailById = new Map(
      users
        .filter((user) => userIds.includes(user.id))
        .map((user) => [user.id, user.email ?? ""]),
    );
    const nameById = new Map(
      (profiles ?? []).map((p) => [
        p.id as string,
        (p.display_name as string) || "Member",
      ]),
    );

    for (const s of endingToday) {
      trialsEnding.push({
        id: s.id,
        full_name: nameById.get(s.user_id) ?? "Member",
        email: emailById.get(s.user_id) ?? "",
        store: storeFromProvider(s.provider),
        takes: takeCounts.get(s.user_id) ?? 0,
        planAfter: isMonthlyPlan(s.plan) ? "month" : "year",
      });
    }
  }

  return {
    pricing: PRICING,
    range,
    kpis: {
      mrr,
      arr: arrFromMrr(mrr),
      monthly,
      yearly,
      trial,
      cancelWeek,
      conversionPct,
    },
    stores,
    days,
    newPayingBars,
    trialsEnding,
    funnel: {
      started,
      still,
      becamePaying,
      cancelledInTrial,
    },
    churn: {
      cancellations,
      cancelPct: activeMembers
        ? +((cancellations / activeMembers) * 100).toFixed(1)
        : 0,
    },
  };
}

async function countTakesInTrial(
  app: ReturnType<typeof createAppClient>,
  ending: SubscriptionRow[],
) {
  const counts = new Map<string, number>();
  await Promise.all(
    ending.map(async (s) => {
      let query = app
        .from("takes")
        .select("id", { count: "exact", head: true })
        .eq("user_id", s.user_id)
        .gte("recorded_at", s.created_at);
      if (s.trial_ends_at) {
        query = query.lte("recorded_at", s.trial_ends_at);
      }
      const { count, error } = await query;
      if (error) throw error;
      counts.set(s.user_id, count ?? 0);
    }),
  );
  return counts;
}
