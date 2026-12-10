"use client";

import { Icon } from "@/components/icons";
import { Avatar } from "@/components/ui/avatar";
import { Drawer } from "@/components/ui/drawer";
import { ADMIN_NAV } from "@/lib/nav";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SignOutButton } from "./sign-out-button";

export function AdminMobileTabs({
  fullName = "Admin",
  roleLabel = "Team",
}: {
  fullName?: string;
  roleLabel?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-10 hidden items-center justify-between bg-navy px-3.5 py-3 max-[900px]:flex">
        <Link
          href="/overview"
          aria-label="Say It Well admin overview"
          className="text-left text-[24px] font-extrabold tracking-[-0.06em] text-white"
        >
          say<span className="text-blue2">.</span>
        </Link>
        <button
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={open}
          aria-controls="admin-mobile-drawer-nav"
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 text-white hover:bg-white/10"
        >
          <Icon name="menu" size={22} />
        </button>
      </header>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        side="left"
        title={
          <div className="text-[26px] font-extrabold tracking-[-0.06em]">
            say<span className="text-blue">.</span>
            <small className="mt-0.5 block text-[11px] font-extrabold tracking-[0.16em] text-soft uppercase">
              Admin
            </small>
          </div>
        }
      >
        <nav id="admin-mobile-drawer-nav" className="flex flex-col gap-1">
          {ADMIN_NAV.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex w-full items-center gap-[11px] rounded-xl px-3 py-2.5 text-left text-sm font-bold text-muted",
                  active && "text-white shadow-[0_6px_16px_#003CFA40]",
                  !active && "hover:bg-ground",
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
                  style={{ color: active ? "#fff" : "#56627A" }}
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
        </nav>
        <div className="mt-auto flex items-center gap-2.5 rounded-[14px] bg-ground p-3">
          <Avatar
            name={fullName}
            background="linear-gradient(140deg,#FFB547,#FF6B4A)"
          />
          <div className="min-w-0 flex-1">
            <b className="block truncate text-[13px]">{fullName}</b>
            <div className="text-[11.5px] text-soft">{roleLabel}</div>
          </div>
          <SignOutButton />
        </div>
      </Drawer>
    </>
  );
}
