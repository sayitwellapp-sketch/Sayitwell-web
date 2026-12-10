import { io } from "next/cache";
import { Suspense } from "react";
import { getSupportData } from "@/lib/data/support";
import { SupportClient } from "./support-client";

async function SupportContent() {
  await io();
  const data = await getSupportData();
  return <SupportClient data={data} />;
}

export default function SupportPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-muted">Loading support…</div>}
    >
      <SupportContent />
    </Suspense>
  );
}
