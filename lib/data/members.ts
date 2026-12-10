import { createAdminClient } from "@/lib/supabase/admin";
import { createAppClient } from "@/lib/supabase/app";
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

type MemberExtras = Pick<
  MemberRow,
  "plan" | "store" | "main_goal" | "streak" | "score" | "last_active" | "is_test"
>;

export async function listMembers(
  filters: MemberFilters = {},
): Promise<Paginated<MemberRow>> {
  const admin = createAdminClient();
  const app = createAppClient();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, filters.pageSize ?? 50));
  const profiles: Array<{
    id: string;
    display_name: string | null;
    created_at: string;
  }> = [];

  for (let from = 0; ; from += 1000) {
    const { data, error } = await app
      .from("profiles")
      .select("id, display_name, created_at")
      .order("created_at", { ascending: true })
      .range(from, from + 999);
    if (error) throw error;
    profiles.push(...((data ?? []) as typeof profiles));
    if (!data || data.length < 1000) break;
  }

  const emails = new Map<string, string>();
  for (let authPage = 1; ; authPage += 1) {
    const { data, error } = await app.auth.admin.listUsers({
      page: authPage,
      perPage: 1000,
    });
    if (error) throw error;
    for (const user of data.users) {
      if (user.email) emails.set(user.id, user.email);
    }
    if (data.users.length < 1000) break;
  }

  const subscriptions: Array<{
    user_id: string;
    plan: string;
    status: string;
    provider: string;
    trial_ends_at: string | null;
    updated_at: string;
  }> = [];
  const existingMembers = new Map<
    string,
    MemberExtras
  >();

  for (let offset = 0; offset < profiles.length; offset += 100) {
    const ids = profiles.slice(offset, offset + 100).map((profile) => profile.id);
    const [subscriptionResult, memberResult] = await Promise.all([
      app
        .from("subscriptions")
        .select("user_id, plan, status, provider, trial_ends_at, updated_at")
        .in("user_id", ids)
        .order("updated_at", { ascending: false }),
      admin
        .from("members")
        .select("id, plan, store, main_goal, streak, score, last_active, is_test")
        .in("id", ids),
    ]);
    if (subscriptionResult.error) throw subscriptionResult.error;
    if (memberResult.error) throw memberResult.error;
    subscriptions.push(...((subscriptionResult.data ?? []) as typeof subscriptions));
    for (const row of memberResult.data ?? []) {
      existingMembers.set(row.id, row as MemberExtras);
    }
  }

  const subscriptionByUser = new Map<string, (typeof subscriptions)[number]>();
  for (const subscription of subscriptions) {
    if (!subscriptionByUser.has(subscription.user_id)) {
      subscriptionByUser.set(subscription.user_id, subscription);
    }
  }

  const now = Date.now();
  let members: MemberRow[] = profiles.map((profile) => {
    const existing = existingMembers.get(profile.id);
    const subscription = subscriptionByUser.get(profile.id);
    let plan = existing?.plan ?? "lapsed";
    let store = existing?.store ?? null;

    if (subscription) {
      store =
        subscription.provider === "apple"
          ? "apple"
          : subscription.provider === "google"
            ? "google"
            : "web";
      if (subscription.status !== "active") {
        plan = "lapsed";
      } else if (
        subscription.trial_ends_at &&
        new Date(subscription.trial_ends_at).getTime() > now
      ) {
        plan = "trial";
      } else if (subscription.plan === "month" || subscription.plan === "monthly") {
        plan = "monthly";
      } else if (subscription.plan === "year" || subscription.plan === "yearly") {
        plan = "yearly";
      } else {
        plan = "lapsed";
      }
    }

    return {
      id: profile.id,
      external_id: null,
      full_name: profile.display_name || "Member",
      email: emails.get(profile.id) ?? "",
      plan,
      store,
      main_goal: existing?.main_goal ?? null,
      takes: 0,
      streak: existing?.streak ?? 0,
      score: existing?.score ?? null,
      last_active: existing?.last_active ?? null,
      joined_at: profile.created_at,
      is_test: existing?.is_test ?? false,
      created_at: profile.created_at,
    };
  });

  const testMode = filters.test ?? "exclude";
  if (testMode === "exclude") members = members.filter((member) => !member.is_test);
  if (testMode === "only") members = members.filter((member) => member.is_test);
  if (filters.plan) members = members.filter((member) => member.plan === filters.plan);
  if (filters.store) members = members.filter((member) => member.store === filters.store);
  if (filters.q?.trim()) {
    const q = filters.q.trim().toLowerCase();
    members = members.filter(
      (member) =>
        member.full_name.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q),
    );
  }

  const total = members.length;
  const from = (page - 1) * pageSize;
  const pageMembers = members.slice(from, from + pageSize);

  for (let offset = 0; offset < pageMembers.length; offset += 25) {
    const batch = pageMembers.slice(offset, offset + 25);
    const counts = await Promise.all(
      batch.map(async (member) => {
        const { count, error } = await app
          .from("takes")
          .select("id", { count: "exact", head: true })
          .eq("user_id", member.id);
        if (error) throw error;
        return { id: member.id, takes: count ?? 0 };
      }),
    );
    const countById = new Map(counts.map((row) => [row.id, row.takes]));
    for (const member of batch) {
      member.takes = countById.get(member.id) ?? 0;
    }
  }

  return {
    items: pageMembers,
    page,
    pageSize,
    total,
  };
}

export async function getMembersPageData(
  filters: MemberFilters = {},
): Promise<MembersPageData> {
  return { members: await listMembers(filters) };
}

export async function setMemberTestFlag(memberId: string, isTest: boolean) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("members")
    .update({ is_test: isTest })
    .eq("id", memberId)
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data as MemberRow | null;
}
