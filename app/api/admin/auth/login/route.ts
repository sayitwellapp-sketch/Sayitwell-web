import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getAdminProfileByEmail } from "@/lib/auth/profile";
import {
  isLoginLocked,
  logAdminActivity,
  logAdminLogin,
  requestMeta,
} from "@/lib/auth/logging";
import { handleRouteError, jsonError, jsonOk } from "@/lib/api";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(req: Request) {
  try {
    const body = bodySchema.parse(await req.json());
    const email = body.email.trim().toLowerCase();
    const { ipAddress, userAgent } = requestMeta(req);

    if (await isLoginLocked(email)) {
      await logAdminLogin({
        email,
        success: false,
        failureReason: "locked",
        ipAddress,
        userAgent,
      });
      return jsonError(
        "Too many failed attempts. Try again in 15 minutes.",
        429,
        "LOCKED",
      );
    }

    const profile = await getAdminProfileByEmail(email);

    if (!profile || !profile.is_active) {
      await logAdminLogin({
        email,
        success: false,
        failureReason: "not_admin",
        ipAddress,
        userAgent,
      });
      return jsonError("Invalid credentials", 401, "INVALID");
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: body.password,
    });

    if (error || !data.user) {
      await logAdminLogin({
        email,
        userId: profile.user_id,
        success: false,
        failureReason: error?.message ?? "auth_failed",
        ipAddress,
        userAgent,
      });
      return jsonError("Invalid credentials", 401, "INVALID");
    }

    await logAdminLogin({
      email,
      userId: data.user.id,
      success: true,
      ipAddress,
      userAgent,
    });

    await logAdminActivity({
      actorId: data.user.id,
      actorEmail: email,
      action: "admin.login",
      ipAddress,
    });

    return jsonOk({
      userId: data.user.id,
      email,
      role: profile.role,
      fullName: profile.full_name,
    });
  } catch (err) {
    return handleRouteError(err);
  }
}
