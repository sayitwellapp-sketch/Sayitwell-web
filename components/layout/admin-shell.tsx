import { ToastProvider } from "@/components/ui/toast";
import type { ReactNode } from "react";
import { AdminMobileTabs } from "./admin-mobile-tabs";
import { AdminSidebar } from "./admin-sidebar";

export function AdminShell({
  children,
  fullName,
  roleLabel,
}: {
  children: ReactNode;
  fullName?: string;
  roleLabel?: string;
}) {
  return (
    <ToastProvider>
      <AdminMobileTabs fullName={fullName} roleLabel={roleLabel} />
      <div className="grid min-h-screen grid-cols-1 min-[901px]:grid-cols-[240px_1fr]">
        <AdminSidebar fullName={fullName} roleLabel={roleLabel} />
        <main className="min-w-0 px-[30px] pt-[26px] pb-10 max-[900px]:px-3.5 max-[900px]:pt-[18px]">
          {children}
        </main>
      </div>
    </ToastProvider>
  );
}
