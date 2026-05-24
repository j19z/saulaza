import { KnockoutPredictions } from "@/components/knockout-predictions";

export default async function KnockoutPredictionsPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <KnockoutPredictions code={code} />;
}
