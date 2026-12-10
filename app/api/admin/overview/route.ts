import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { getOverviewStats } from "@/lib/data/overview";
import { handleRouteError, jsonOk } from "@/lib/api";

const rangeSchema = z.enum(["7d", "30d", "90d", "12m"]).default("30d");

export async function GET(req: Request) {
  try {
    await requireAdminSession("overview.read");
    const url = new URL(req.url);
    const range = rangeSchema.parse(url.searchParams.get("range") ?? "30d");
    const stats = await getOverviewStats(range);
    return jsonOk(stats);
  } catch (err) {
    return handleRouteError(err);
  }
}
