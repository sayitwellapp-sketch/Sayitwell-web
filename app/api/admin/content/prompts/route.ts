import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { createPrompt } from "@/lib/data/content";
import { logActivity } from "@/lib/data/activity";
import { handleRouteError, jsonOk } from "@/lib/api";

const bodySchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  category: z.string().min(1),
  level: z.number().int().min(1).max(5).default(2),
  seconds: z.number().int().positive().default(30),
  is_live: z.boolean().default(false),
  opener: z.string().nullable().optional(),
  hints: z.array(z.string().trim().min(1)).length(4),
  model_answer: z.string().nullable().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await requireAdminSession("content.write");
    const body = bodySchema.parse(await req.json());
    const row = await createPrompt({
      id: body.id,
      question: body.question,
      category: body.category,
      level: body.level,
      seconds: body.seconds,
      is_live: body.is_live,
      opener: body.opener ?? null,
      hints: body.hints,
      model_answer: body.model_answer ?? null,
    });
    await logActivity(
      session.profile.full_name || session.email,
      `Created prompt ${body.id}`,
    );
    return jsonOk(row);
  } catch (err) {
    return handleRouteError(err);
  }
}
