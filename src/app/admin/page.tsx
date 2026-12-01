import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { getAdminDashboardData } from "@/lib/data";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { SchemaSetupNotice } from "@/components/SchemaSetupNotice";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const data = await getAdminDashboardData();
  if (data.schemaMissing) {
    return <SchemaSetupNotice />;
  }

  return (
    <AdminDashboard
      initialTasks={data.tasks}
      initialSubmissions={data.submissions}
      initialSettings={data.settings}
      adminEmail={admin.email || ""}
    />
  );
}
