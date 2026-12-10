import { io } from "next/cache";
import { Suspense } from "react";
import { getUsageData } from "@/lib/data/usage";
import { UsageClient } from "./usage-client";

async function UsageContent() {
  await io();
  const data = await getUsageData();
  return <UsageClient data={data} />;
}

export default function UsagePage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-muted">Loading usage…</div>}
    >
      <UsageContent />
    </Suspense>
  );
}
