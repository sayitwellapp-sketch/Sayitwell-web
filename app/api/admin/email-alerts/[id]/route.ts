import { requireAdminSession } from "@/lib/auth/session";
import { handleRouteError, jsonError } from "@/lib/api";

export async function PATCH() {
  try {
    await requireAdminSession("settings.write");
    return jsonError(
      "Email alerts cannot be updated because no alerts table is configured.",
      501,
      "NOT_CONFIGURED",
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
