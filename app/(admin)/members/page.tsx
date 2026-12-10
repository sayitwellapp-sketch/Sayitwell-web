import { getMembersPageData } from "@/lib/data/members";
import { MembersClient } from "./members-client";

export default async function MembersPage() {
  const data = await getMembersPageData();
  return <MembersClient data={data} />;
}
