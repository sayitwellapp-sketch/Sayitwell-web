import { io } from "next/cache";
import { Suspense } from "react";
import { getAiData } from "@/lib/data/ai";
import { AiClient } from "./ai-client";

async function AiContent() {
  await io();
  const data = await getAiData();
  return <AiClient data={data} />;
}

export default function AiPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-muted">Loading AI activity…</div>}
    >
      <AiContent />
    </Suspense>
  );
}
