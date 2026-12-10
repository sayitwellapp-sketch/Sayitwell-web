import { getContentData } from "@/lib/data/content";
import { ContentClient } from "./content-client";

export default async function ContentPage() {
  const data = await getContentData();
  return <ContentClient data={data} />;
}
