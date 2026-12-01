import { createClient, type User } from "@supabase/supabase-js";

export const SCREENSHOTS_BUCKET = "task-screenshots";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      "Supabase admin environment variables (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) are not configured."
    );
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function ensureScreenshotsBucket() {
  const supabase = createAdminClient();
  const { data: buckets, error } = await supabase.storage.listBuckets();
  if (error) {
    throw error;
  }

  const exists = buckets?.some((b) => b.name === SCREENSHOTS_BUCKET);
  if (!exists) {
    const { error: createError } = await supabase.storage.createBucket(
      SCREENSHOTS_BUCKET,
      {
        public: true,
        fileSizeLimit: 5 * 1024 * 1024,
        allowedMimeTypes: ["image/png", "image/jpeg", "image/webp", "image/gif"],
      }
    );
    if (createError && !createError.message.toLowerCase().includes("already exists")) {
      throw createError;
    }
  }
}

export function isAdminUser(user: User | null | undefined): boolean {
  if (!user) return false;

  const allowedEmails = (process.env.ADMIN_EMAIL || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (allowedEmails.length > 0) {
    return !!user.email && allowedEmails.includes(user.email.toLowerCase());
  }

  return user.app_metadata?.role === "admin";
}
