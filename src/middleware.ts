import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { hasPublicSupabaseEnv, isAdminUser } from "@/lib/supabase/env";

const TWENTY_FOUR_HOURS = 60 * 60 * 24;

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  if (!hasPublicSupabaseEnv()) {
    return response;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: {
          name: string;
          value: string;
          options: CookieOptions;
        }[]
      ) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          const isClearing = options?.maxAge === 0 || value === "";
          response.cookies.set(name, value, {
            ...options,
            path: options?.path || "/",
            sameSite: options?.sameSite || "lax",
            maxAge: isClearing ? 0 : TWENTY_FOUR_HOURS,
          });
        });
      },
    },
  });

  // Refresh session token automatically so admin stays logged in across 24 hours
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (
    request.nextUrl.pathname === "/admin/login" &&
    user &&
    isAdminUser(user)
  ) {
    const adminUrl = request.nextUrl.clone();
    adminUrl.pathname = "/admin";
    const redirectResponse = NextResponse.redirect(adminUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie);
    });
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
