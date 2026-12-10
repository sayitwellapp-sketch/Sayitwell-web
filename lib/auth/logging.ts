import { createAdminClient } from "@/lib/supabase/admin";

type LoginLogInput = {
  email: string;
  userId?: string | null;
  success: boolean;
  failureReason?: string;
  ipAddress?: string | null;
  userAgent?: string | null;
};

export async function logAdminLogin(input: LoginLogInput) {
  try {
    const admin = createAdminClient();
    await admin.from("activity_log").insert({
      actor: input.email.toLowerCase(),
      action: input.success
        ? "Admin login succeeded"
        : `Admin login failed (${input.failureReason ?? "unknown"})`,
      when_label: "Just now",
    });
  } catch {
    // Never block auth on logging failures
  }
}

const LOCKOUT_WINDOW_MINUTES = 15;
const LOCKOUT_MAX_FAILURES = 5;

/** Soft lockout based on recent failed login rows in activity_log. */
export async function isLoginLocked(email: string) {
  try {
    const admin = createAdminClient();
    const since = new Date(
      Date.now() - LOCKOUT_WINDOW_MINUTES * 60 * 1000,
    ).toISOString();
    const needle = email.toLowerCase();

    const { data, error } = await admin
      .from("activity_log")
      .select("id, actor, action, created_at")
      .eq("actor", needle)
      .ilike("action", "Admin login failed%")
      .gte("created_at", since);

    if (error) return false;
    return (data?.length ?? 0) >= LOCKOUT_MAX_FAILURES;
  } catch {
    return false;
  }
}

type ActivityInput = {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
};

export async function logAdminActivity(input: ActivityInput) {
  try {
    const admin = createAdminClient();
    await admin.from("activity_log").insert({
      actor: input.actorEmail ?? input.actorId ?? "admin",
      action: input.action,
      when_label: "Just now",
    });
  } catch {
    // Never block auth on logging failures
  }
}

export function requestMeta(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");
  const ipAddress =
    forwarded?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    null;
  const userAgent = req.headers.get("user-agent");
  return { ipAddress, userAgent };
}
