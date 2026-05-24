import { LeaderboardPage } from "@/components/leaderboard-page";

export default async function TablaPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <LeaderboardPage code={code} />;
}
