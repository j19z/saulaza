import { AdminPage } from "@/components/admin-page";

export default async function AdminTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <AdminPage token={token} />;
}
