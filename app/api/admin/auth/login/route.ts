import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getAdminProfileForUser } from "@/lib/auth/profile";
import type { AdminProfile } from "@/lib/types";
import { handleRouteError, jsonError, jsonOk } from "@/lib/api";

const bodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(req: Request) {
  try {
    const body = bodySchema.parse(await req.json());
    const email = body.email.trim().toLowerCase();

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: body.password,
    });

    if (error || !data.user) {
      return jsonError("Invalid credentials", 401, "INVALID");
    }

    let profile: AdminProfile | null;
    try {
      profile = await getAdminProfileForUser(data.user);
    } catch (profileError) {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      throw profileError;
    }

    if (!profile || !profile.is_active) {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      return jsonError("Invalid credentials", 401, "INVALID");
    }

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
