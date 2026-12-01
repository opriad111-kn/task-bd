import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { getAdminDashboardData } from "@/lib/data";
import { getMissingEnvVars } from "@/lib/supabase/env";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { SchemaSetupNotice } from "@/components/SchemaSetupNotice";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const missingEnv = getMissingEnvVars();
  if (missingEnv.length > 0) {
    return <SchemaSetupNotice missingEnv={missingEnv} />;
  }

  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const data = await getAdminDashboardData();
  if (data.missingEnv.length > 0 || data.schemaMissing) {
    return <SchemaSetupNotice missingEnv={data.missingEnv} />;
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
