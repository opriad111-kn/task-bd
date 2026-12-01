import { createBrowserClient } from "@supabase/ssr";

const TWENTY_FOUR_HOURS = 60 * 60 * 24;

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY) are not configured."
    );
  }

  return createBrowserClient(url, anonKey, {
    cookieOptions: {
      maxAge: TWENTY_FOUR_HOURS,
      path: "/",
      sameSite: "lax",
    },
  });
}
