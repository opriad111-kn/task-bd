import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import {
  createAdminClient,
  ensureScreenshotsBucket,
  SCREENSHOTS_BUCKET,
} from "@/lib/supabase/admin";
import {
  isValidImageMagicBytes,
  validateSecretCodeInput,
  validateWorkerInfo,
} from "@/lib/validation";
import type { TaskPage } from "@/types/task";

const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MIN_FILE_BYTES = 1024;

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const slug = String(formData.get("slug") || "").trim();
    const workerInfo = String(formData.get("workerInfo") || "").trim();
    const secretCode = String(formData.get("secretCode") || "").trim();
    const fileEntry = formData.get("screenshot");

    if (!slug) {
      return NextResponse.json(
        { error: "টাস্ক পেজ শনাক্ত করা যায়নি।" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const { data: taskData, error: taskError } = await supabase
      .from("tasks")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (taskError) {
      return NextResponse.json(
        { error: "সার্ভারে টাস্ক লোড করতে সমস্যা হয়েছে।" },
        { status: 500 }
      );
    }

    const task = taskData as TaskPage | null;
    if (!task || !task.is_active) {
      return NextResponse.json(
        { error: "এই কাজটি বর্তমানে চালু নেই।" },
        { status: 404 }
      );
    }

    if (task.worker_field_enabled) {
      const workerErr = validateWorkerInfo(
        workerInfo,
        task.worker_field_label,
        task.worker_field_required
      );
      if (workerErr) {
        return NextResponse.json({ error: workerErr }, { status: 400 });
      }
    }

    const codeErr = validateSecretCodeInput(
      secretCode,
      task.secret_code_mode,
      task.secret_code,
      task.secret_code_label
    );
    if (codeErr) {
      return NextResponse.json({ error: codeErr }, { status: 400 });
    }

    let screenshotUrl = "";
    let screenshotPath = "";

    const file = fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null;

    if (task.screenshot_required && !file) {
      return NextResponse.json(
        { error: "অনুগ্রহ করে কাজের স্ক্রিনশট আপলোড করুন।" },
        { status: 400 }
      );
    }

    if (file) {
      if (!ALLOWED_MIME_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: "শুধুমাত্র PNG, JPG, WEBP অথবা GIF ছবি আপলোড করুন।" },
          { status: 400 }
        );
      }
      if (file.size < MIN_FILE_BYTES) {
        return NextResponse.json(
          { error: "সঠিক ও স্পষ্ট স্ক্রিনশট ফাইল আপলোড করুন।" },
          { status: 400 }
        );
      }
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: "স্ক্রিনশট সাইজ সর্বোচ্চ ৫ মেগাবাইট (5MB) হতে পারবে।" },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      if (!isValidImageMagicBytes(new Uint8Array(buffer.subarray(0, 16)))) {
        return NextResponse.json(
          { error: "ফাইলটি সঠিক ইমেজ ফরম্যাটে নেই। আসল স্ক্রিনশট আপলোড করুন।" },
          { status: 400 }
        );
      }

      await ensureScreenshotsBucket();

      const ext = MIME_TO_EXT[file.type] || "png";
      const safeSlug = slug.replace(/[^a-zA-Z0-9_-]/g, "_");
      const objectPath = `${safeSlug}/${Date.now()}-${randomUUID()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(SCREENSHOTS_BUCKET)
        .upload(objectPath, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: "স্ক্রিনশট আপলোড ব্যর্থ হয়েছে। আবার চেষ্টা করুন।" },
          { status: 500 }
        );
      }

      const { data: pubData } = supabase.storage
        .from(SCREENSHOTS_BUCKET)
        .getPublicUrl(objectPath);

      screenshotPath = objectPath;
      screenshotUrl = pubData.publicUrl;
    }

    const { error: insertError } = await supabase.from("submissions").insert({
      task_id: task.id,
      task_slug: task.slug,
      worker_info: workerInfo,
      secret_code_entered: secretCode,
      screenshot_url: screenshotUrl,
      screenshot_path: screenshotPath,
      status: "pending",
    });

    if (insertError) {
      if (screenshotPath) {
        await supabase.storage.from(SCREENSHOTS_BUCKET).remove([screenshotPath]);
      }
      return NextResponse.json(
        { error: "সাবমিশন সেভ করতে সমস্যা হয়েছে।" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "সার্ভারে অপ্রত্যাশিত সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
