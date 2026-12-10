import { getOverviewStats } from "@/lib/data/overview";
import { OverviewClient } from "./overview-client";

export default async function OverviewPage() {
  const data = await getOverviewStats();
  return <OverviewClient data={data} />;
}
