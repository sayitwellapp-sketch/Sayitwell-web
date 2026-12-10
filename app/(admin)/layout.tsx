import { AdminShell } from "@/components/layout/admin-shell";
import { createClient } from "@/lib/supabase/server";
import { getAdminProfileForUser } from "@/lib/auth/profile";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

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
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-muted">Loading admin…</div>}
    >
      <AuthenticatedAdminLayout>{children}</AuthenticatedAdminLayout>
    </Suspense>
  );
}

async function AuthenticatedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const profile = await getAdminProfileForUser(user);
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
