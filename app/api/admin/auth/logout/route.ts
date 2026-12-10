import { createClient } from "@/lib/supabase/server";
import { logAdminActivity, requestMeta } from "@/lib/auth/logging";
import { handleRouteError, jsonOk } from "@/lib/api";

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { ipAddress } = requestMeta(req);
      await logAdminActivity({
        actorId: user.id,
        actorEmail: user.email,
        action: "admin.logout",
        ipAddress,
      });
    }

    await supabase.auth.signOut();
    return jsonOk({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
