import { requireAdminSession } from "@/lib/auth/session";
import { getContentData } from "@/lib/data/content";
import { handleRouteError, jsonOk } from "@/lib/api";

export async function GET() {
  try {
    await requireAdminSession("content.read");
    return jsonOk(await getContentData());
  } catch (err) {
    return handleRouteError(err);
  }
}
