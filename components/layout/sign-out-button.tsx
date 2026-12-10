"use client";

import { Icon } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    if (busy) return;
    setBusy(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Sign out"
      disabled={busy}
      className="bg-transparent p-0"
    >
      <Icon name="out" size={17} style={{ color: "#8FA3C8" }} />
    </button>
  );
}
