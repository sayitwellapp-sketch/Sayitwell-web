import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { updateAppSettings } from "@/lib/data/team";
import { logActivity } from "@/lib/data/activity";
import { handleRouteError, jsonOk } from "@/lib/api";

const bodySchema = z.object({
  ai_enabled: z.boolean().optional(),
  drills_enabled: z.boolean().optional(),
  voice_enabled: z.boolean().optional(),
  maintenance: z.boolean().optional(),
  take_limit: z.number().int().positive().optional(),
  drill_limit: z.number().int().positive().optional(),
});

export async function PATCH(req: Request) {
  try {
    const session = await requireAdminSession("settings.write");
    const body = bodySchema.parse(await req.json());
    const row = await updateAppSettings(body);
    const keys = Object.keys(body).join(", ");
    await logActivity(
      session.profile.full_name || session.email,
      `Updated app settings (${keys})`,
    );
    return jsonOk(row);
  } catch (err) {
    return handleRouteError(err);
  }
}
