import { io } from "next/cache";
import { Suspense } from "react";
import { getTeamData } from "@/lib/data/team";
import { TeamClient } from "./team-client";

async function TeamContent() {
  await io();
  const data = await getTeamData();
  return <TeamClient data={data} />;
}

export default function TeamPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-muted">Loading team…</div>}
    >
      <TeamContent />
    </Suspense>
  );
}
