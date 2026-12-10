import { AdminShell } from "@/components/layout/admin-shell";
import { createClient } from "@/lib/supabase/server";
import { getAdminProfileByUserId } from "@/lib/auth/profile";
import { redirect } from "next/navigation";

const ROLE_LABEL: Record<string, string> = {
  owner: "Owner",
  admin: "Admin",
  support: "Support",
  viewer: "Viewer",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const profile = await getAdminProfileByUserId(user.id);
  if (!profile?.is_active) {
    redirect("/login");
  }

  return (
    <AdminShell
      fullName={profile.full_name || profile.email}
      roleLabel={ROLE_LABEL[profile.role] ?? profile.role}
    >
      {children}
    </AdminShell>
  );
}
