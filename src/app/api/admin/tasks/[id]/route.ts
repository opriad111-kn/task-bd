import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { createAdminClient, SCREENSHOTS_BUCKET } from "@/lib/supabase/admin";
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

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: Request, context: RouteContext) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as Record<string, unknown>;
    const supabase = createAdminClient();

    // Quick toggle support if only `is_active` is passed
    if (Object.keys(body).length === 1 && typeof body.is_active === "boolean") {
      const { data, error } = await supabase
        .from("tasks")
        .update({
          is_active: body.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select("*")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ task: data });
    }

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

    const payload = {
      slug,
      sort_order: Number(body.sort_order) || 1,
      is_active: body.is_active !== false,
      badge_text: String(body.badge_text || "").trim(),
      title,
      highlight_word: String(body.highlight_word || "").trim(),
      subtitle: String(body.subtitle || "").trim(),
      steps: sanitizeSteps(body.steps),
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
        body.worker_field_label || "আপনার নাম বা জিমেইল"
      ).trim(),
      worker_field_placeholder: String(
        body.worker_field_placeholder || "যেমন: Rahim / example@gmail.com"
      ).trim(),
      screenshot_required: body.screenshot_required !== false,
      submit_button_text: String(
        body.submit_button_text || "কাজ সম্পন্ন — সাবমিট করুন"
      ).trim(),
      congrats_title: String(
        body.congrats_title || "অভিনন্দন! আপনার কাজ সম্পন্ন হয়েছে"
      ).trim(),
      congrats_subtitle: String(
        body.congrats_subtitle || "Congratulations! Task Submitted"
      ).trim(),
      congrats_message: String(
        body.congrats_message ||
          "আপনার কাজের স্ক্রিনশট ও তথ্য সফলভাবে জমা হয়েছে। নিয়ম মেনে কাজ করার জন্য ধন্যবাদ!"
      ).trim(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("tasks")
      .update(payload)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: `/${slug} পেজটি আগে থেকেই অন্য কাজে ব্যবহার হচ্ছে!` },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Keep task_slug synced in submissions if slug changed
    await supabase
      .from("submissions")
      .update({ task_slug: slug })
      .eq("task_id", id);

    return NextResponse.json({ task: data });
  } catch {
    return NextResponse.json({ error: "অবৈধ অনুরোধ।" }, { status: 400 });
  }
}

export async function DELETE(_req: Request, context: RouteContext) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = createAdminClient();

  const { data: subs } = await supabase
    .from("submissions")
    .select("screenshot_path")
    .eq("task_id", id);

  const paths = (subs || [])
    .map((s) => s.screenshot_path)
    .filter((p): p is string => typeof p === "string" && p.length > 0);

  if (paths.length > 0) {
    await supabase.storage.from(SCREENSHOTS_BUCKET).remove(paths);
  }

  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
