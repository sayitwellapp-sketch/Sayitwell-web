import { createAdminClient } from "@/lib/supabase/admin";
import type { SupportStatus } from "@/lib/types";

export type SupportMessage = {
  id: string;
  type: string;
  from_name: string;
  message: string;
  when_label: string;
  status: SupportStatus;
  created_at: string;
};

export type SupportPayload = {
  messages: SupportMessage[];
  kpis: {
    neu: number;
    open: number;
    solvedWeek: number;
  };
};

export async function getSupportData(): Promise<SupportPayload> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("support_messages")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;

  const messages = (data ?? []) as SupportMessage[];
  return {
    messages,
    kpis: {
      neu: messages.filter((m) => m.status === "new").length,
      open: messages.filter((m) => m.status === "open").length,
      solvedWeek: messages.filter((m) => m.status === "done").length,
    },
  };
}

export async function updateSupportStatus(id: string, status: SupportStatus) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("support_messages")
    .update({ status })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data as SupportMessage | null;
}
