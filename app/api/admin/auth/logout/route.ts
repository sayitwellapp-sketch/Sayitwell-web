import { createClient } from "@/lib/supabase/server";
import { handleRouteError, jsonOk } from "@/lib/api";

export async function POST() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
    return jsonOk({ ok: true });
  } catch (err) {
    return handleRouteError(err);
  }
}
