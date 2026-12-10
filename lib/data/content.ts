import { createAdminClient } from "@/lib/supabase/admin";
import { createAppClient } from "@/lib/supabase/app";
import type { PromptRow } from "@/lib/types";

export type NotificationRow = {
  id: string;
  message: string;
  when_rule: string;
  status: string;
  created_at: string;
};

export type OnboardingRow = {
  id: string;
  body: string;
  updated_at: string;
};

export type ContentPayload = {
  prompts: PromptRow[];
  notifications: NotificationRow[];
  onboarding: OnboardingRow[];
};

export async function getContentData(): Promise<ContentPayload> {
  const admin = createAdminClient();
  const app = createAppClient();
  const [
    { data: prompts, error: promptsError },
    { data: usage, error: usageError },
    { data: notifications, error: notificationsError },
    { data: onboarding, error: onboardingError },
  ] = await Promise.all([
    app.from("prompts").select("*").order("id", { ascending: true }),
    app.from("prompt_usage_counts").select("prompt_id, uses"),
    admin
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: true }),
    admin.from("onboarding_copy").select("*").order("id", { ascending: true }),
  ]);

  if (promptsError) throw promptsError;
  if (usageError) throw usageError;
  if (notificationsError) throw notificationsError;
  if (onboardingError) throw onboardingError;

  const usesByPrompt = new Map(
    (usage ?? []).map((row) => [row.prompt_id as string, Number(row.uses)]),
  );
  return {
    prompts: ((prompts ?? []) as PromptRow[]).map((prompt) => ({
      ...prompt,
      uses: usesByPrompt.get(prompt.id) ?? 0,
    })),
    notifications: (notifications ?? []) as NotificationRow[],
    onboarding: (onboarding ?? []) as OnboardingRow[],
  };
}

export async function updatePrompt(
  id: string,
  patch: Partial<
    Pick<
      PromptRow,
      | "question"
      | "category"
      | "level"
      | "seconds"
      | "is_live"
      | "opener"
      | "hints"
      | "model_answer"
    >
  >,
) {
  const app = createAppClient();
  const { data, error } = await app
    .from("prompts")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error(`Prompt ${id} was not found`);
  const { data: usage, error: usageError } = await app
    .from("prompt_usage_counts")
    .select("uses")
    .eq("prompt_id", id)
    .maybeSingle();
  if (usageError) throw usageError;
  return { ...data, uses: Number(usage?.uses ?? 0) } as PromptRow;
}

export async function createPrompt(
  input: Omit<PromptRow, "uses" | "updated_at"> & { uses?: number },
) {
  const app = createAppClient();
  const { data, error } = await app
    .from("prompts")
    .insert({
      id: input.id,
      question: input.question,
      category: input.category,
      level: input.level,
      seconds: input.seconds,
      is_live: input.is_live,
      opener: input.opener,
      hints: input.hints,
      model_answer: input.model_answer,
    })
    .select("*")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Prompt insert did not return a row");
  return { ...data, uses: 0 } as PromptRow;
}

export async function updateOnboardingCopy(id: string, body: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("onboarding_copy")
    .update({ body, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data as OnboardingRow | null;
}
