import { io } from "next/cache";
import { Suspense } from "react";
import { getContentData } from "@/lib/data/content";
import { ContentClient } from "./content-client";

async function ContentContent() {
  await io();
  const data = await getContentData();
  return <ContentClient data={data} />;
}

export default function ContentPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted">Loading content…</div>}>
      <ContentContent />
    </Suspense>
  );
}
