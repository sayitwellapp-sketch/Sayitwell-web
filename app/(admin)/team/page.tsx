import { getTeamData } from "@/lib/data/team";
import { TeamClient } from "./team-client";

export default async function TeamPage() {
  const data = await getTeamData();
  return <TeamClient data={data} />;
}
