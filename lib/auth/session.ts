import { createClient } from "@/lib/supabase/server";
import {
  getAdminProfileByUserId,
  touchAdminLastSeen,
} from "@/lib/auth/profile";
import type { AdminProfile, AdminRole } from "@/lib/types";
import {
  assertPermission,
  PermissionError,
  type Permission,
} from "@/lib/permissions";

export class AuthError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 401, code = "UNAUTHORIZED") {
    super(message);
    this.name = "AuthError";
    this.status = status;
    this.code = code;
  }
}

export type AdminSession = {
  userId: string;
  email: string;
  profile: AdminProfile;
  role: AdminRole;
};

export async function requireAdminSession(
  permission?: Permission,
): Promise<AdminSession> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new AuthError("Not authenticated");
  }

  const profile = await getAdminProfileByUserId(user.id);

  if (!profile || !profile.is_active) {
    throw new AuthError("Admin access denied", 403, "NOT_ADMIN");
  }

  const session: AdminSession = {
    userId: user.id,
    email: profile.email,
    profile,
    role: profile.role,
  };

  if (permission) {
    try {
      assertPermission(session.role, permission);
    } catch (e) {
      if (e instanceof PermissionError) {
        throw new AuthError(e.message, 403, e.code);
      }
      throw e;
    }
  }

  void touchAdminLastSeen(user.id);

  return session;
}
