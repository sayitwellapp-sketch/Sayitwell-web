import { requireAdminSession } from "@/lib/auth/session";
import { getSupportData } from "@/lib/data/support";
import { handleRouteError, jsonOk } from "@/lib/api";

export async function GET() {
  try {
    await requireAdminSession("support.read");
    return jsonOk(await getSupportData());
  } catch (err) {
    return handleRouteError(err);
  }
}
