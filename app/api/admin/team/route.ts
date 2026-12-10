import { requireAdminSession } from "@/lib/auth/session";
import { getTeamData } from "@/lib/data/team";
import { handleRouteError, jsonOk } from "@/lib/api";

export async function GET() {
  try {
    await requireAdminSession("team.read");
    return jsonOk(await getTeamData());
  } catch (err) {
    return handleRouteError(err);
  }
}
