import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { updatePrompt } from "@/lib/data/content";
import { logActivity } from "@/lib/data/activity";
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
    const session = await requireAdminSession("content.write");
    const { id } = await ctx.params;
    const body = bodySchema.parse(await req.json());
    const row = await updatePrompt(id, body);
    if (body.is_live !== undefined) {
      await logActivity(
        session.profile.full_name || session.email,
        body.is_live
          ? `Turned on prompt ${id}`
          : `Turned off prompt ${id}`,
      );
    } else {
      await logActivity(
        session.profile.full_name || session.email,
        `Updated prompt ${id}`,
      );
    }
    return jsonOk(row);
  } catch (err) {
    return handleRouteError(err);
  }
}
