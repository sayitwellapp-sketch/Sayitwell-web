import { io } from "next/cache";
import { Suspense } from "react";
import { getSubscriptionsData } from "@/lib/data/subscriptions";
import { SubscriptionsClient } from "./subscriptions-client";

async function SubscriptionsContent() {
  await io();
  const data = await getSubscriptionsData("30d");
  return <SubscriptionsClient data={data} />;
}

export default function SubscriptionsPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-muted">Loading subscriptions…</div>}
    >
      <SubscriptionsContent />
    </Suspense>
  );
}
