import { createAdminClient } from "@/lib/supabase/admin";
import type { AdminProfile, AdminRole } from "@/lib/types";

/** Raw row from either legacy or new admin_profiles shape. */
type RawAdminProfile = {
  id?: string;
  user_id?: string;
  email: string;
  full_name?: string | null;
  role: string;
  is_active?: boolean | null;
  mfa_required?: boolean | null;
  two_factor_enabled?: boolean | null;
  last_seen_at?: string | null;
  deactivated_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export function normalizeAdminProfile(row: RawAdminProfile): AdminProfile {
  const userId = row.user_id ?? row.id;
  if (!userId) {
    throw new Error("admin_profiles row missing id");
  }

  return {
    user_id: userId,
    email: row.email,
    full_name: row.full_name ?? "",
    role: row.role as AdminRole,
    is_active: row.is_active ?? true,
    mfa_required: row.mfa_required ?? false,
    two_factor_enabled: row.two_factor_enabled ?? false,
    last_seen_at: row.last_seen_at ?? null,
    deactivated_at: row.deactivated_at ?? null,
    created_at: row.created_at ?? new Date(0).toISOString(),
    updated_at: row.updated_at ?? row.created_at ?? new Date(0).toISOString(),
  };
}

export async function getAdminProfileByEmail(email: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("admin_profiles")
    .select("*")
    .eq("email", email.toLowerCase())
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  return normalizeAdminProfile(data as RawAdminProfile);
}

export async function getAdminProfileByUserId(userId: string) {
  const admin = createAdminClient();

  // Live schema uses `id` (= auth.users.id). Newer migration may use `user_id`.
  const byId = await admin
    .from("admin_profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (!byId.error && byId.data) {
    return normalizeAdminProfile(byId.data as RawAdminProfile);
  }

  const byUserId = await admin
    .from("admin_profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (byUserId.error) throw byUserId.error;
  if (!byUserId.data) return null;
  return normalizeAdminProfile(byUserId.data as RawAdminProfile);
}

export async function touchAdminLastSeen(userId: string) {
  const admin = createAdminClient();
  const now = new Date().toISOString();

  const primary = await admin
    .from("admin_profiles")
    .update({ last_seen_at: now })
    .eq("id", userId);

  if (!primary.error) return;

  await admin
    .from("admin_profiles")
    .update({ last_seen_at: now })
    .eq("user_id", userId);
}

export async function markTwoFactorEnabled(userId: string, enabled = true) {
  const admin = createAdminClient();
  const primary = await admin
    .from("admin_profiles")
    .update({ two_factor_enabled: enabled })
    .eq("id", userId);

  if (!primary.error) return;

  await admin
    .from("admin_profiles")
    .update({ two_factor_enabled: enabled })
    .eq("user_id", userId);
}
