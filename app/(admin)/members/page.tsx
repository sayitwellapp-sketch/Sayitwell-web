import { io } from "next/cache";
import { Suspense } from "react";
import { getMembersPageData } from "@/lib/data/members";
import { MembersClient } from "./members-client";

async function MembersContent() {
  await io();
  const data = await getMembersPageData({ test: "include" });
  return <MembersClient data={data} />;
}

export default function MembersPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-muted">Loading members…</div>}
    >
      <MembersContent />
    </Suspense>
  );
}
