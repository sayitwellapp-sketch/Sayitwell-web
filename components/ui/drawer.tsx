"use client";

import { Icon } from "@/components/icons";
import type { ReactNode } from "react";

export function Drawer({
  open,
  onClose,
  title,
  side = "right",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  side?: "left" | "right";
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-20 flex bg-[#06143355] ${
        side === "left"
          ? "items-stretch justify-start px-[clamp(16px,10vw,48px)] py-[clamp(12px,4vh,22px)]"
          : "justify-end"
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex h-full ${
          side === "left" ? "w-full max-w-[336px]" : "w-full max-w-[460px]"
        } flex-col gap-3.5 overflow-y-auto bg-white p-6 ${
          side === "left"
            ? "shadow-[20px_0_40px_#06143322]"
            : "shadow-[-20px_0_40px_#06143322]"
        }`}
      >
        {title ? (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">{title}</div>
            <button type="button" aria-label="Close" onClick={onClose}>
              <Icon name="x" size={20} />
            </button>
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
}
