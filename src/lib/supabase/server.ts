import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

const TWENTY_FOUR_HOURS = 60 * 60 * 24;

export async function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY) are not configured."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: {
          name: string;
          value: string;
          options: CookieOptions;
        }[]
      ) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            const isClearing = options?.maxAge === 0 || value === "";
            cookieStore.set(name, value, {
              ...options,
              path: options?.path || "/",
              sameSite: options?.sameSite || "lax",
              maxAge: isClearing ? 0 : TWENTY_FOUR_HOURS,
            });
          });
        } catch {
          // Called from a Server Component where cookies cannot be set directly.
        }
      },
    },
  });
}
