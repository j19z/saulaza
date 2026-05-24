import { GroupPredictions } from "@/components/group-predictions";

export default async function GroupPredictionsPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <GroupPredictions code={code} />;
}
