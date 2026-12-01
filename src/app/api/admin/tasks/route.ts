import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  DEFAULT_INSTRUCTIONS_TITLE,
  DEFAULT_SCREENSHOT_LABEL,
  normalizeTask,
} from "@/lib/data";
import type { SecretCodeMode, TaskStep } from "@/types/task";

const RESERVED_SLUGS = new Set(["admin", "api", "task", "favicon.ico", "robots.txt"]);

function sanitizeSlug(raw: unknown): string {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9_-]/g, "");
}

function sanitizeSteps(raw: unknown): TaskStep[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item, idx) => {
    const s = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    return {
      badge: String(s.badge || `ধাপ ${idx + 1}`).trim(),
      title: String(s.title || "").trim(),
      description: String(s.description || "").trim(),
      color: (["blue", "purple", "green", "amber", "pink"].includes(String(s.color))
        ? s.color
        : (["blue", "purple", "green"] as const)[idx % 3]) as TaskStep["color"],
      icon: (["user", "clipboard", "shield", "link", "sparkles", "check"].includes(
        String(s.icon)
      )
        ? s.icon
        : (["user", "clipboard", "shield"] as const)[idx % 3]) as TaskStep["icon"],
    };
  });
}

function sanitizeSecretMode(raw: unknown): SecretCodeMode {
  if (raw === "display" || raw === "verify" || raw === "collect" || raw === "none") {
    return raw;
  }
  return "none";
}

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const tasks = ((data as Record<string, unknown>[]) || []).map(normalizeTask);
  return NextResponse.json({ tasks });
}

export async function POST(req: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const slug = sanitizeSlug(body.slug);

    if (!slug || RESERVED_SLUGS.has(slug)) {
      return NextResponse.json(
        { error: "সঠিক পেজ নম্বর/স্লাগ দিন (যেমন: 1, 2, 3 বা bonus-1)।" },
        { status: 400 }
      );
    }

    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json(
        { error: "টাস্কের শিরোনাম (Title) দিতে হবে।" },
        { status: 400 }
      );
    }

    const stepsPayload = {
      items: sanitizeSteps(body.steps),
      instructions_title: String(
        body.instructions_title || DEFAULT_INSTRUCTIONS_TITLE
      ).trim(),
      screenshot_label: String(
        body.screenshot_label || DEFAULT_SCREENSHOT_LABEL
      ).trim(),
      screenshot_hint: String(body.screenshot_hint ?? "").trim(),
    };

    const payload = {
      slug,
      sort_order: Number(body.sort_order) || 1,
      is_active: body.is_active !== false,
      badge_text: String(body.badge_text || "").trim(),
      title,
      highlight_word: String(body.highlight_word || "").trim(),
      subtitle: String(body.subtitle || "").trim(),
      steps: stepsPayload,
      warning_text: String(body.warning_text || "").trim(),
      helper_text: String(body.helper_text || "").trim(),
      cta_text: String(body.cta_text || "কাজ শুরু করুন").trim(),
      job_url: String(body.job_url || "").trim(),
      secret_code_mode: sanitizeSecretMode(body.secret_code_mode),
      secret_code: String(body.secret_code || "").trim(),
      secret_code_label: String(
        body.secret_code_label || "গোপন কোড (Secret Code)"
      ).trim(),
      submit_title: String(
        body.submit_title || "কাজের প্রুফ ও স্ক্রিনশট সাবমিট করুন"
      ).trim(),
      worker_field_enabled: body.worker_field_enabled !== false,
      worker_field_required: body.worker_field_required !== false,
      worker_field_label: String(
        body.worker_field_label || "আপনার সঠিক জিমেইল (Gmail)"
      ).trim(),
      worker_field_placeholder: String(
        body.worker_field_placeholder || "example@gmail.com"
      ).trim(),
      screenshot_required: body.screenshot_required !== false,
      submit_button_text: String(
        body.submit_button_text || "কাজ সম্পন্ন — সাবমিট করুন"
      ).trim(),
      congrats_title: String(body.congrats_title || "Congratulations!").trim(),
      congrats_subtitle: String(
        body.congrats_subtitle || "TASK COMPLETED"
      ).trim(),
      congrats_message: String(
        body.congrats_message ||
          "Your work and screenshot proof have been submitted successfully. Thank you for completing the task accurately."
      ).trim(),
    };

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("tasks")
      .insert(payload)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: `/${slug} পেজটি আগে থেকেই তৈরি আছে! অন্য নম্বর/স্লাগ দিন।` },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { task: normalizeTask(data as Record<string, unknown>) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "অবৈধ অনুরোধ।" }, { status: 400 });
  }
}
