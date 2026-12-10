import { createAppClient } from "@/lib/supabase/app";
import type { User } from "@supabase/supabase-js";

const PAGE_SIZE = 1000;

export async function listAppAuthUsers(
  app: ReturnType<typeof createAppClient> = createAppClient(),
) {
  const users: User[] = [];

  for (let page = 1; ; page += 1) {
    const { data, error } = await app.auth.admin.listUsers({
      page,
      perPage: PAGE_SIZE,
    });
    if (error) throw error;

    users.push(...data.users);
    if (data.users.length < PAGE_SIZE) break;
  }

  return users;
}

export function isExcludedAppUser(user: User) {
  return isAdminAppUser(user) || user.app_metadata.is_test === true;
}

export function isAdminAppUser(user: User) {
  return (
    typeof user.app_metadata.admin_role === "string" &&
    user.app_metadata.admin_role.length > 0
  );
}
