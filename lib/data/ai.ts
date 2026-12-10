import type { RangeKey } from "@/components/ui/range-selector";
import { rangeStartDay } from "@/lib/data/range";
import { isExcludedAppUser, listAppAuthUsers } from "@/lib/data/app-users";
import { createAppClient } from "@/lib/supabase/app";

export type AiPayload = {
  range: RangeKey;
  kpis: {
    takesToday: number;
    activeMembers: number;
  };
  days: string[];
  takeSeries: number[];
};

type ProfileRow = { id: string };
type TakeRow = { id: string; user_id: string; recorded_at: string };

const PAGE_SIZE = 1000;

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
  now: Date,
) {
  const takes: TakeRow[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await app
      .from("takes")
      .select("id, user_id, recorded_at")
      .gte("recorded_at", start.toISOString())
      .lte("recorded_at", now.toISOString())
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

export async function getAiData(
  range: RangeKey = "30d",
): Promise<AiPayload> {
  const app = createAppClient();
  const now = new Date();
  const start = new Date(`${rangeStartDay(range, now)}T00:00:00.000Z`);
  const todayStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const [profiles, users, takes] = await Promise.all([
    loadProfiles(app),
    listAppAuthUsers(app),
    loadTakes(app, start, now),
  ]);
  const excludedIds = new Set(
    users.filter(isExcludedAppUser).map((user) => user.id),
  );
  const memberIds = new Set(
    profiles
      .map((profile) => profile.id)
      .filter((id) => !excludedIds.has(id)),
  );
  const memberTakes = takes.filter((take) => memberIds.has(take.user_id));
  const days = buildDays(start, now);
  const countByDay = new Map(days.map((day) => [day, 0]));
  for (const take of memberTakes) {
    const day = take.recorded_at.slice(0, 10);
    if (countByDay.has(day)) {
      countByDay.set(day, (countByDay.get(day) ?? 0) + 1);
    }
  }

  return {
    range,
    kpis: {
      takesToday: memberTakes.filter(
        (take) => new Date(take.recorded_at) >= todayStart,
      ).length,
      activeMembers: memberIds.size,
    },
    days,
    takeSeries: days.map((day) => countByDay.get(day) ?? 0),
  };
}
