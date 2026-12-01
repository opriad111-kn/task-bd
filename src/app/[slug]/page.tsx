import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicTaskBySlug } from "@/lib/data";
import { TaskPageView } from "@/components/TaskPageView";
import { SchemaSetupNotice } from "@/components/SchemaSetupNotice";

export const dynamic = "force-dynamic";

const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "task",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const decoded = decodeURIComponent(slug);
  if (RESERVED_SLUGS.has(decoded.toLowerCase())) {
    return {};
  }

  const { task } = await getPublicTaskBySlug(decoded);
  if (!task) {
    return { title: "কাজ পাওয়া যায়নি | TaskBD" };
  }

  return {
    title: `${task.title} | TaskBD`,
    description: task.subtitle || task.badge_text,
  };
}

export default async function DynamicTaskSlugPage({ params }: PageProps) {
  const { slug } = await params;
  const decoded = decodeURIComponent(slug);

  if (RESERVED_SLUGS.has(decoded.toLowerCase())) {
    notFound();
  }

  const { task, schemaMissing, missingEnv } = await getPublicTaskBySlug(decoded);

  if (missingEnv.length > 0 || schemaMissing) {
    return <SchemaSetupNotice missingEnv={missingEnv} />;
  }

  if (!task) {
    notFound();
  }

  return <TaskPageView task={task} />;
}
