import { getUsageData } from "@/lib/data/usage";
import { UsageClient } from "./usage-client";

export default async function UsagePage() {
  const data = await getUsageData();
  return <UsageClient data={data} />;
}
