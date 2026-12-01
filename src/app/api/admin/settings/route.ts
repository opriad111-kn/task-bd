import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";

export async function PUT(req: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const homeMode = body.home_mode === "redirect" ? "redirect" : "hub";

    const payload = {
      id: 1,
      site_name: String(body.site_name || "TaskBD").trim(),
      home_badge: String(body.home_badge || "অফিসিয়াল কাজের তালিকা").trim(),
      home_title: String(body.home_title || "আজকের সহজ টাস্কসমূহ").trim(),
      home_highlight: String(body.home_highlight || "").trim(),
      home_subtitle: String(body.home_subtitle || "").trim(),
      home_mode: homeMode,
      redirect_slug: String(body.redirect_slug || "1").trim(),
      updated_at: new Date().toISOString(),
    };

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("site_settings")
      .upsert(payload, { onConflict: "id" })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ settings: data });
  } catch {
    return NextResponse.json({ error: "অবৈধ অনুরোধ।" }, { status: 400 });
  }
}
