"use client";

import { ADMIN_NAV } from "@/lib/nav";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminMobileTabs() {
  const pathname = usePathname();

  return (
    <div className="sticky top-0 z-10 hidden gap-1.5 overflow-x-auto bg-navy px-3.5 py-3 max-[900px]:flex">
      {ADMIN_NAV.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "shrink-0 rounded-[10px] px-3 py-2 text-[13px] font-bold text-[#C6D2E8]",
              active && "text-white",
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
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
