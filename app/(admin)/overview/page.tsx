import { io } from "next/cache";
import { Suspense } from "react";
import { getOverviewStats } from "@/lib/data/overview";
import { OverviewClient } from "./overview-client";

async function OverviewContent() {
  await io();
  const data = await getOverviewStats();
  return <OverviewClient data={data} />;
}

export default function OverviewPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-muted">Loading overview…</div>}
    >
      <OverviewContent />
    </Suspense>
  );
}
