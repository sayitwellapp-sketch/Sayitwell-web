import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { setMemberTestFlag } from "@/lib/data/members";
import { logActivity } from "@/lib/data/activity";
import { handleRouteError, jsonOk } from "@/lib/api";

const bodySchema = z.object({
  is_test: z.boolean(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdminSession("members.write");
    const { id } = await ctx.params;
    const body = bodySchema.parse(await req.json());
    const member = await setMemberTestFlag(id, body.is_test);
    if (member) {
      await logActivity(
        session.profile.full_name || session.email,
        body.is_test
          ? `Tagged ${member.full_name} as test`
          : `Untagged ${member.full_name} as test`,
      );
    }
    return jsonOk(member);
  } catch (err) {
    return handleRouteError(err);
  }
}
