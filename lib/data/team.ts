import { createAdminClient } from "@/lib/supabase/admin";
import { relativeLastSeen } from "@/lib/labels";
import type { AdminRole } from "@/lib/types";

export type TeamMember = {
  id: string;
  full_name: string;
  email: string;
  role: AdminRole;
  two_factor_enabled: boolean;
  last_seen_label: string;
};

export type AppSettingsRow = {
  id: number;
  ai_enabled: boolean;
  drills_enabled: boolean;
  voice_enabled: boolean;
  maintenance: boolean;
  take_limit: number;
  drill_limit: number;
  rules_version: string;
  scoring_model: string;
  stt_model: string;
  tts_voice: string;
};

export type EmailAlertRow = {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
};

export type ActivityRow = {
  id: string;
  actor: string;
  action: string;
  when_label: string;
};

export type TeamPayload = {
  team: TeamMember[];
  settings: AppSettingsRow;
  alerts: EmailAlertRow[];
  activity: ActivityRow[];
};

export async function getTeamData(): Promise<TeamPayload> {
  const admin = createAdminClient();
  const [profilesResult, settingsResult, alertsResult, activityResult] =
    await Promise.all([
      admin
        .from("admin_profiles")
        .select("id, full_name, email, role, two_factor_enabled, last_seen_at")
        .order("created_at", { ascending: true }),
      admin.from("app_settings").select("*").eq("id", 1).maybeSingle(),
      admin.from("email_alerts").select("*").order("id", { ascending: true }),
      admin
        .from("activity_log")
        .select("id, actor, action, when_label")
        .order("created_at", { ascending: false })
        .limit(40),
    ]);
  const queryError = [
    profilesResult.error,
    settingsResult.error,
    alertsResult.error,
    activityResult.error,
  ].find(Boolean);
  if (queryError) throw queryError;

  const profiles = profilesResult.data;
  const settings = settingsResult.data;
  const alerts = alertsResult.data;
  const activity = activityResult.data;

  return {
    team: (profiles ?? []).map((p) => ({
      id: p.id as string,
      full_name: p.full_name as string,
      email: p.email as string,
      role: p.role as AdminRole,
      two_factor_enabled: Boolean(p.two_factor_enabled),
      last_seen_label: relativeLastSeen(p.last_seen_at as string | null),
    })),
    settings: (settings ?? {
      id: 1,
      ai_enabled: true,
      drills_enabled: true,
      voice_enabled: true,
      maintenance: false,
      take_limit: 30,
      drill_limit: 20,
      rules_version: "—",
      scoring_model: "—",
      stt_model: "—",
      tts_voice: "—",
    }) as AppSettingsRow,
    alerts: (alerts ?? []) as EmailAlertRow[],
    activity: (activity ?? []) as ActivityRow[],
  };
}

export async function updateAppSettings(patch: Partial<AppSettingsRow>) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("app_settings")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", 1)
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data as AppSettingsRow | null;
}

export async function updateEmailAlert(id: string, enabled: boolean) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("email_alerts")
    .update({ enabled })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data as EmailAlertRow | null;
}
