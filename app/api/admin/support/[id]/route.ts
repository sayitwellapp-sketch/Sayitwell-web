import { requireAdminSession } from "@/lib/auth/session";
import { handleRouteError, jsonError } from "@/lib/api";

export async function PATCH() {
  try {
    await requireAdminSession("support.write");
    return jsonError(
      "Support status updates are unavailable because reports have no status field.",
      501,
      "NOT_CONFIGURED",
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
