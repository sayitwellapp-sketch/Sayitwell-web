import { requireAdminSession } from "@/lib/auth/session";
import { handleRouteError, jsonError } from "@/lib/api";

export async function PATCH() {
  try {
    await requireAdminSession("content.write");
    return jsonError(
      "Onboarding copy cannot be edited because no onboarding table is configured.",
      501,
      "NOT_CONFIGURED",
    );
  } catch (err) {
    return handleRouteError(err);
  }
}
