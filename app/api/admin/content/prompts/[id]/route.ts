import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { updatePrompt } from "@/lib/data/content";
import { handleRouteError, jsonOk } from "@/lib/api";

const bodySchema = z.object({
  question: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  level: z.number().int().min(1).max(5).optional(),
  seconds: z.number().int().positive().optional(),
  is_live: z.boolean().optional(),
  opener: z.string().nullable().optional(),
  hints: z.array(z.string().trim().min(1)).length(4).optional(),
  model_answer: z.string().nullable().optional(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminSession("content.write");
    const { id } = await ctx.params;
    const body = bodySchema.parse(await req.json());
    const row = await updatePrompt(id, body);
    return jsonOk(row);
  } catch (err) {
    return handleRouteError(err);
  }
}
