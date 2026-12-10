import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { setMemberTestFlag } from "@/lib/data/members";
import { handleRouteError, jsonOk } from "@/lib/api";

const bodySchema = z.object({
  is_test: z.boolean(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdminSession("members.write");
    const { id } = await ctx.params;
    const body = bodySchema.parse(await req.json());
    const member = await setMemberTestFlag(id, body.is_test);
    return jsonOk(member);
  } catch (err) {
    return handleRouteError(err);
  }
}
