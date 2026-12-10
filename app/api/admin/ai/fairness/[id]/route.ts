import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { markFairnessReview } from "@/lib/data/ai";
import { logActivity } from "@/lib/data/activity";
import { handleRouteError, jsonOk } from "@/lib/api";

const bodySchema = z.object({
  fair: z.boolean(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdminSession("ai.fairness");
    const { id } = await ctx.params;
    const body = bodySchema.parse(await req.json());
    const row = await markFairnessReview(id, body.fair);
    await logActivity(
      session.profile.full_name || session.email,
      `Marked fairness review ${id} as ${body.fair ? "fair" : "unfair"}`,
    );
    return jsonOk(row);
  } catch (err) {
    return handleRouteError(err);
  }
}
