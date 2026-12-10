import { createAdminClient } from "@/lib/supabase/admin";

export async function logActivity(actor: string, action: string) {
  const admin = createAdminClient();
  const now = new Date();
  const when_label = now.toLocaleString("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    day: "numeric",
    month: "short",
  });
  await admin.from("activity_log").insert({
    actor,
    action,
    when_label: `Today ${when_label.split(",").pop()?.trim() ?? when_label}`,
  });
}
