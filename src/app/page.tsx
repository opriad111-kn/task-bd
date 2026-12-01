import { redirect } from "next/navigation";
import { getActiveTasks, getSiteSettings } from "@/lib/data";
import { HomeHubView } from "@/components/HomeHubView";
import { SchemaSetupNotice } from "@/components/SchemaSetupNotice";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ settings, schemaMissing, missingEnv }, { tasks, schemaMissing: tasksMissing }] =
    await Promise.all([getSiteSettings(), getActiveTasks()]);

  if (missingEnv.length > 0 || schemaMissing || tasksMissing) {
    return <SchemaSetupNotice missingEnv={missingEnv} />;
  }

  if (settings.home_mode === "redirect" && settings.redirect_slug) {
    redirect(`/${encodeURIComponent(settings.redirect_slug)}`);
  }

  return <HomeHubView settings={settings} tasks={tasks} />;
}
