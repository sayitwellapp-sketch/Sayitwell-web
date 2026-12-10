"use client";

import { Icon } from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { ADMIN_NAV } from "@/lib/nav";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOutButton } from "./sign-out-button";

export function AdminSidebar({
  fullName = "Admin",
  roleLabel = "Team",
}: {
  fullName?: string;
  roleLabel?: string;
}) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen flex-col gap-1 bg-navy px-3.5 py-[22px] text-white max-[900px]:hidden min-[901px]:flex">
      <div className="px-2.5 pb-1 text-[28px] font-extrabold tracking-[-0.06em]">
        say<span className="text-blue2">.</span>
        <small className="mt-0.5 block text-[11px] font-extrabold tracking-[0.16em] text-[#8FA3C8] uppercase">
          Admin
        </small>
      </div>
      <div className="h-3.5" />
      {ADMIN_NAV.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex w-full items-center gap-[11px] rounded-xl px-3 py-2.5 text-left text-sm font-bold text-[#C6D2E8]",
              active && "text-white shadow-[0_6px_16px_#003CFA40]",
              !active && "hover:bg-white/10",
            )}
            style={
              active
                ? {
                    background:
                      "linear-gradient(120deg,var(--blue),var(--purple))",
                  }
                : undefined
            }
          >
            <Icon
              name={item.icon}
              size={18}
              style={{ color: active ? "#fff" : "#8FA3C8" }}
            />
            {item.label}
            {"badge" in item && item.badge ? (
              <span className="ml-auto rounded-full bg-coral px-[7px] py-px text-[11px] text-white">
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
      <div className="mt-auto flex items-center gap-2.5 rounded-[14px] bg-white/5 p-3">
        <Avatar
          name={fullName}
          background="linear-gradient(140deg,#FFB547,#FF6B4A)"
        />
        <div className="min-w-0 flex-1">
          <b className="block truncate text-[13px]">{fullName}</b>
          <div className="text-[11.5px] text-[#8FA3C8]">{roleLabel}</div>
        </div>
        <SignOutButton />
      </div>
    </aside>
  );
}
