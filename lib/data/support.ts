import { createAppClient } from "@/lib/supabase/app";
import { listAppAuthUsers } from "@/lib/data/app-users";

export type SupportMessage = {
  id: string;
  type: string;
  from_name: string;
  message: string;
  when_label: string;
  has_attachment: boolean;
  created_at: string;
};

export type SupportPayload = {
  messages: SupportMessage[];
  kpis: {
    received: number;
    thisWeek: number;
    withAttachments: number;
  };
};

type ReportRow = {
  id: string;
  user_id: string;
  report_type: string;
  message: string;
  attachment_path: string | null;
  created_at: string;
};

type ProfileRow = { id: string; display_name: string | null };
const PAGE_SIZE = 1000;
const PROFILE_BATCH_SIZE = 100;

async function loadReports(app: ReturnType<typeof createAppClient>) {
  const reports: ReportRow[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await app
      .from("reports")
      .select("id, user_id, report_type, message, attachment_path, created_at")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;

    const page = (data ?? []) as ReportRow[];
    reports.push(...page);
    if (page.length < PAGE_SIZE) break;
  }
  return reports;
}

export async function getSupportData(): Promise<SupportPayload> {
  const app = createAppClient();
  const [rows, users] = await Promise.all([
    loadReports(app),
    listAppAuthUsers(app),
  ]);
  const userIds = [...new Set(rows.map((report) => report.user_id))];
  const profiles: ProfileRow[] = [];
  for (let offset = 0; offset < userIds.length; offset += PROFILE_BATCH_SIZE) {
    const ids = userIds.slice(offset, offset + PROFILE_BATCH_SIZE);
    const { data, error } = await app
      .from("profiles")
      .select("id, display_name")
      .in("id", ids);
    if (error) throw error;
    profiles.push(...((data ?? []) as ProfileRow[]));
  }

  const profileNames = new Map(
    profiles.map((profile) => [
      profile.id,
      profile.display_name,
    ]),
  );
  const userEmails = new Map(users.map((user) => [user.id, user.email ?? ""]));
  const messages = rows.map((report) => ({
    id: report.id,
    type: report.report_type,
    from_name:
      profileNames.get(report.user_id) ||
      userEmails.get(report.user_id) ||
      "Member",
    message: report.message,
    when_label: new Date(report.created_at).toLocaleString("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }),
    has_attachment: report.attachment_path !== null,
    created_at: report.created_at,
  }));
  const weekStart = Date.now() - 7 * 86_400_000;

  return {
    messages,
    kpis: {
      received: messages.length,
      thisWeek: messages.filter(
        (message) => Date.parse(message.created_at) >= weekStart,
      ).length,
      withAttachments: messages.filter((message) => message.has_attachment)
        .length,
    },
  };
}
