import { QuinielaDashboard } from "@/components/quiniela-dashboard";

export default async function QuinielaPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <QuinielaDashboard code={code} />;
}
