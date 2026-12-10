import { requireAdminSession } from "@/lib/auth/session";
import { handleRouteError, jsonError } from "@/lib/api";

export async function PATCH() {
  try {
    await requireAdminSession("ai.fairness");
    return jsonError(
      "Fairness reviews are unavailable because no review table is configured.",
      501,
      "NOT_CONFIGURED",
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
