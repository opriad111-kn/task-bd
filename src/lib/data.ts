import { createAdminClient } from "@/lib/supabase/admin";
import { getMissingEnvVars, hasAdminSupabaseEnv } from "@/lib/supabase/env";
import type {
  PublicTaskPage,
  SiteSettings,
  TaskPage,
  TaskStep,
  TaskSubmission,
} from "@/types/task";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  site_name: "TaskBD",
  home_badge: "অফিসিয়াল কাজের তালিকা",
  home_title: "আজকের সহজ টাস্কসমূহ",
  home_highlight: "সহজ",
  home_subtitle:
    "নিচের যেকোনো কাজ বেছে নিয়ে নিয়ম মেনে সম্পন্ন করুন এবং স্ক্রিনশট সাবমিট করুন",
  home_mode: "hub",
  redirect_slug: "1",
  updated_at: new Date().toISOString(),
};

export const DEFAULT_INSTRUCTIONS_TITLE = "কাজের নিয়মাবলী — যা যা করতে হবে";
export const DEFAULT_SCREENSHOT_LABEL = "কাজের স্ক্রিনশট আপলোড করুন";
export const DEFAULT_SCREENSHOT_HINT =
  "কাজটি সম্পূর্ণ শেষ করার পর কনফার্মেশন বা ড্যাশবোর্ডের স্পষ্ট স্ক্রিনশট তুলে এখানে জমা দিন।";

function isSchemaMissingError(
  error: { code?: string; message?: string } | null
): boolean {
  if (!error) return false;
  const msg = (error.message || "").toLowerCase();
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

function normalizeStepItems(rawList: unknown[]): TaskStep[] {
  return rawList.map((item, idx) => {
    const step = (item && typeof item === "object" ? item : {}) as Record<
      string,
      unknown
    >;
    const color =
      step.color === "blue" ||
      step.color === "purple" ||
      step.color === "green" ||
      step.color === "amber" ||
      step.color === "pink"
        ? step.color
        : (["blue", "purple", "green"] as const)[idx % 3];
    const icon =
      step.icon === "user" ||
      step.icon === "clipboard" ||
      step.icon === "shield" ||
      step.icon === "link" ||
      step.icon === "sparkles" ||
      step.icon === "check"
        ? step.icon
        : (["user", "clipboard", "shield"] as const)[idx % 3];

    return {
      badge:
        typeof step.badge === "string" && step.badge
          ? step.badge
          : `ধাপ ${idx + 1}`,
      title: typeof step.title === "string" ? step.title : "",
      description:
        typeof step.description === "string" ? step.description : "",
      color,
      icon,
    };
  });
}

function unpackStepsPayload(raw: unknown): {
  steps: TaskStep[];
  instructionsTitle: string;
  screenshotLabel: string;
  screenshotHint: string;
} {
  if (Array.isArray(raw)) {
    return {
      steps: normalizeStepItems(raw),
      instructionsTitle: DEFAULT_INSTRUCTIONS_TITLE,
      screenshotLabel: DEFAULT_SCREENSHOT_LABEL,
      screenshotHint: DEFAULT_SCREENSHOT_HINT,
    };
  }

  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    const items = Array.isArray(obj.items) ? normalizeStepItems(obj.items) : [];
    return {
      steps: items,
      instructionsTitle:
        typeof obj.instructions_title === "string" && obj.instructions_title.trim()
          ? obj.instructions_title
          : DEFAULT_INSTRUCTIONS_TITLE,
      screenshotLabel:
        typeof obj.screenshot_label === "string" && obj.screenshot_label.trim()
          ? obj.screenshot_label
          : DEFAULT_SCREENSHOT_LABEL,
      screenshotHint:
        typeof obj.screenshot_hint === "string"
          ? obj.screenshot_hint
          : DEFAULT_SCREENSHOT_HINT,
    };
  }

  return {
    steps: [],
    instructionsTitle: DEFAULT_INSTRUCTIONS_TITLE,
    screenshotLabel: DEFAULT_SCREENSHOT_LABEL,
    screenshotHint: DEFAULT_SCREENSHOT_HINT,
  };
}

export function normalizeTask(row: Record<string, unknown>): TaskPage {
  const unpacked = unpackStepsPayload(row.steps);
  const base = row as unknown as TaskPage;

  return {
    ...base,
    steps: unpacked.steps,
    instructions_title:
      typeof row.instructions_title === "string" && row.instructions_title.trim()
        ? row.instructions_title
        : unpacked.instructionsTitle,
    screenshot_label:
      typeof row.screenshot_label === "string" && row.screenshot_label.trim()
        ? row.screenshot_label
        : unpacked.screenshotLabel,
    screenshot_hint:
      typeof row.screenshot_hint === "string"
        ? row.screenshot_hint
        : unpacked.screenshotHint,
  };
}

export function sanitizeTaskForPublic(task: TaskPage): PublicTaskPage {
  return {
    ...task,
    secret_code: task.secret_code_mode === "display" ? task.secret_code : null,
  };
}

export async function getSiteSettings(): Promise<{
  settings: SiteSettings;
  schemaMissing: boolean;
  missingEnv: string[];
}> {
  const missingEnv = getMissingEnvVars();
  if (!hasAdminSupabaseEnv()) {
    return {
      settings: DEFAULT_SITE_SETTINGS,
      schemaMissing: false,
      missingEnv,
    };
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      if (isSchemaMissingError(error)) {
        return {
          settings: DEFAULT_SITE_SETTINGS,
          schemaMissing: true,
          missingEnv,
        };
      }
      throw error;
    }

    return {
      settings: (data as SiteSettings | null) ?? DEFAULT_SITE_SETTINGS,
      schemaMissing: false,
      missingEnv,
    };
  } catch (err) {
    const e = err as { code?: string; message?: string };
    if (isSchemaMissingError(e)) {
      return {
        settings: DEFAULT_SITE_SETTINGS,
        schemaMissing: true,
        missingEnv,
      };
    }
    throw err;
  }
}

export async function getActiveTasks(): Promise<{
  tasks: PublicTaskPage[];
  schemaMissing: boolean;
  missingEnv: string[];
}> {
  const missingEnv = getMissingEnvVars();
  if (!hasAdminSupabaseEnv()) {
    return { tasks: [], schemaMissing: false, missingEnv };
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      if (isSchemaMissingError(error)) {
        return { tasks: [], schemaMissing: true, missingEnv };
      }
      throw error;
    }

    return {
      tasks: ((data as Record<string, unknown>[]) || [])
        .map(normalizeTask)
        .map(sanitizeTaskForPublic),
      schemaMissing: false,
      missingEnv,
    };
  } catch (err) {
    const e = err as { code?: string; message?: string };
    if (isSchemaMissingError(e)) {
      return { tasks: [], schemaMissing: true, missingEnv };
    }
    throw err;
  }
}

export async function getPublicTaskBySlug(slug: string): Promise<{
  task: PublicTaskPage | null;
  schemaMissing: boolean;
  missingEnv: string[];
}> {
  const missingEnv = getMissingEnvVars();
  if (!hasAdminSupabaseEnv()) {
    return { task: null, schemaMissing: false, missingEnv };
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      if (isSchemaMissingError(error)) {
        return { task: null, schemaMissing: true, missingEnv };
      }
      throw error;
    }

    if (!data) {
      return { task: null, schemaMissing: false, missingEnv };
    }

    return {
      task: sanitizeTaskForPublic(normalizeTask(data as Record<string, unknown>)),
      schemaMissing: false,
      missingEnv,
    };
  } catch (err) {
    const e = err as { code?: string; message?: string };
    if (isSchemaMissingError(e)) {
      return { task: null, schemaMissing: true, missingEnv };
    }
    throw err;
  }
}

export async function getAdminDashboardData(): Promise<{
  tasks: TaskPage[];
  submissions: TaskSubmission[];
  settings: SiteSettings;
  schemaMissing: boolean;
  missingEnv: string[];
}> {
  const missingEnv = getMissingEnvVars();
  if (!hasAdminSupabaseEnv()) {
    return {
      tasks: [],
      submissions: [],
      settings: DEFAULT_SITE_SETTINGS,
      schemaMissing: false,
      missingEnv,
    };
  }

  try {
    const supabase = createAdminClient();

    const [settingsRes, tasksRes, submissionsRes] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase
        .from("tasks")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("submissions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(300),
    ]);

    if (
      isSchemaMissingError(settingsRes.error) ||
      isSchemaMissingError(tasksRes.error) ||
      isSchemaMissingError(submissionsRes.error)
    ) {
      return {
        tasks: [],
        submissions: [],
        settings: DEFAULT_SITE_SETTINGS,
        schemaMissing: true,
        missingEnv,
      };
    }

    if (settingsRes.error) throw settingsRes.error;
    if (tasksRes.error) throw tasksRes.error;
    if (submissionsRes.error) throw submissionsRes.error;

    return {
      tasks: ((tasksRes.data as Record<string, unknown>[]) || []).map(normalizeTask),
      submissions: (submissionsRes.data as TaskSubmission[]) || [],
      settings: (settingsRes.data as SiteSettings | null) ?? DEFAULT_SITE_SETTINGS,
      schemaMissing: false,
      missingEnv,
    };
  } catch (err) {
    const e = err as { code?: string; message?: string };
    if (isSchemaMissingError(e)) {
      return {
        tasks: [],
        submissions: [],
        settings: DEFAULT_SITE_SETTINGS,
        schemaMissing: true,
        missingEnv,
      };
    }
    throw err;
  }
}
