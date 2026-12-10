import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { updateOnboardingCopy } from "@/lib/data/content";
import { logActivity } from "@/lib/data/activity";
import { handleRouteError, jsonOk } from "@/lib/api";

const bodySchema = z.object({
  items: z.array(
    z.object({
      id: z.string().min(1),
      body: z.string(),
    }),
  ),
});

export async function PATCH(req: Request) {
  try {
    const session = await requireAdminSession("content.write");
    const body = bodySchema.parse(await req.json());
    const updated = [];
    for (const item of body.items) {
      updated.push(await updateOnboardingCopy(item.id, item.body));
    }
    await logActivity(
      session.profile.full_name || session.email,
      "Updated onboarding copy",
    );
    return jsonOk(updated);
  } catch (err) {
    return handleRouteError(err);
  }
}
