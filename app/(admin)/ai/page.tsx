import { getAiData } from "@/lib/data/ai";
import { AiClient } from "./ai-client";

export default async function AiPage() {
  const data = await getAiData();
  return <AiClient data={data} />;
}
