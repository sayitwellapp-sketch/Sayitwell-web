import { getSubscriptionsData } from "@/lib/data/subscriptions";
import { SubscriptionsClient } from "./subscriptions-client";

export default async function SubscriptionsPage() {
  const data = await getSubscriptionsData("30d");
  return <SubscriptionsClient data={data} />;
}
