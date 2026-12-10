import { createAdminClient } from "@/lib/supabase/admin";
import type { AdminProfile, AdminRole } from "@/lib/types";
import type { User } from "@supabase/supabase-js";

type RawProfile = {
  id: string;
  display_name: string | null;
};

const ADMIN_ROLES: readonly AdminRole[] = [
  "owner",
  "admin",
  "support",
  "viewer",
];

function getAdminRole(user: User): AdminRole | null {
  const role: unknown = user.app_metadata.admin_role;
  return ADMIN_ROLES.find((allowedRole) => allowedRole === role) ?? null;
}

function getMetadataString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function isAuthUserActive(user: User) {
  if (user.deleted_at) return false;
  if (!user.banned_until) return true;

  const bannedUntil = Date.parse(user.banned_until);
  return Number.isFinite(bannedUntil) && bannedUntil <= Date.now();
}

function normalizeProfile(user: User, profile: RawProfile): AdminProfile | null {
  const role = getAdminRole(user);
  if (!role || !user.email) return null;

  const metadataName =
    getMetadataString(user.user_metadata.display_name) ??
    getMetadataString(user.user_metadata.full_name);

  return {
    user_id: user.id,
    email: user.email,
    full_name: profile.display_name ?? metadataName ?? "",
    role,
    is_active: isAuthUserActive(user),
    last_sign_in_at: user.last_sign_in_at ?? null,
    created_at: user.created_at,
  };
}

export async function getAdminProfileForUser(user: User) {
  if (!getAdminRole(user) || !user.email) return null;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("profiles")
    .select("id, display_name")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return normalizeProfile(user, data as RawProfile);
}

export async function listAdminProfiles() {
  const admin = createAdminClient();
  const perPage = 1000;
  const users: User[] = [];

  for (let page = 1; ; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;

    users.push(...data.users);
    if (data.users.length < perPage) break;
  }

  const adminUsers = users.filter(
    (user) => getAdminRole(user) !== null && user.email,
  );
  if (!adminUsers.length) return [];

  const { data, error } = await admin
    .from("profiles")
    .select("id, display_name")
    .in(
      "id",
      adminUsers.map((user) => user.id),
    );

  if (error) throw error;

  const profilesById = new Map(
    ((data ?? []) as RawProfile[]).map((profile) => [profile.id, profile]),
  );

  return adminUsers
    .map((user) => {
      const profile = profilesById.get(user.id);
      return profile ? normalizeProfile(user, profile) : null;
    })
    .filter((profile): profile is AdminProfile => profile !== null)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}
