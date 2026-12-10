import { z } from "zod";
import { requireAdminSession } from "@/lib/auth/session";
import { getMembersPageData, listMembers } from "@/lib/data/members";
import { handleRouteError, jsonOk } from "@/lib/api";

const querySchema = z.object({
  q: z.string().optional(),
  plan: z.enum(["yearly", "monthly", "trial", "lapsed"]).optional(),
  store: z.enum(["apple", "google", "web"]).optional(),
  test: z.enum(["include", "exclude", "only"]).optional(),
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
  full: z.enum(["1", "true"]).optional(),
});

export async function GET(req: Request) {
  try {
    await requireAdminSession("members.read");
    const url = new URL(req.url);
    const filters = querySchema.parse(
      Object.fromEntries(url.searchParams.entries()),
    );
    if (filters.full) {
      return jsonOk(await getMembersPageData(filters));
    }
    return jsonOk(await listMembers(filters));
  } catch (err) {
    return handleRouteError(err);
  }
}
