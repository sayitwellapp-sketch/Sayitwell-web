import { listAdminProfiles } from "@/lib/auth/profile";
import { relativeLastSeen } from "@/lib/labels";
import { createAdminClient } from "@/lib/supabase/admin";
import type { AdminRole } from "@/lib/types";

export type TeamMember = {
  id: string;
  full_name: string;
  email: string;
  role: AdminRole;
  two_factor_enabled: boolean;
  last_seen_label: string;
};

export type TeamPayload = {
  team: TeamMember[];
};

export async function getTeamData(): Promise<TeamPayload> {
  const admin = createAdminClient();
  const profiles = await listAdminProfiles();
  const team = await Promise.all(
    profiles.map(async (profile) => {
      const { data, error } = await admin.auth.admin.mfa.listFactors({
        userId: profile.user_id,
      });
      if (error) throw error;

      return {
        id: profile.user_id,
        full_name: profile.full_name,
        email: profile.email,
        role: profile.role,
        two_factor_enabled: data.factors.some(
          (factor) => factor.status === "verified",
        ),
        last_seen_label: relativeLastSeen(profile.last_sign_in_at),
      };
    }),
  );

  return { team };
}
