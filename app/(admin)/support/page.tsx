import { getSupportData } from "@/lib/data/support";
import { SupportClient } from "./support-client";

export default async function SupportPage() {
  const data = await getSupportData();
  return <SupportClient data={data} />;
}
