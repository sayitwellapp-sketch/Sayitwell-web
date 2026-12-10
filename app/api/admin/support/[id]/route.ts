import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { updateSupportStatus } from "@/lib/data/support";
import { logActivity } from "@/lib/data/activity";
import { handleRouteError, jsonOk } from "@/lib/api";

const bodySchema = z.object({
  status: z.enum(["new", "open", "done"]),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdminSession("support.write");
    const { id } = await ctx.params;
    const body = bodySchema.parse(await req.json());
    const row = await updateSupportStatus(id, body.status);
    await logActivity(
      session.profile.full_name || session.email,
      `Support ${id} → ${body.status}`,
    );
    return jsonOk(row);
  } catch (err) {
    return handleRouteError(err);
  }
}
