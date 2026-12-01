"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        setErrorMsg("ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।");
        return;
      }

      // Confirm session works and redirect to admin dashboard
      const res = await fetch("/api/admin/tasks");
      if (res.status === 401) {
        await supabase.auth.signOut();
        setErrorMsg(
          "এই অ্যাকাউন্টে অ্যাডমিন পারমিশন নেই। Supabase-এ role: admin অথবা Vercel-এ ADMIN_EMAIL সেট করুন।"
        );
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setErrorMsg("লগইন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="hero-banner relative overflow-hidden rounded-3xl p-6 text-center text-white">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
            <ShieldCheck className="h-8 w-8 text-amber-300" />
          </div>
          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
            TaskBD অ্যাডমিন প্যানেল
          </h1>
          <p className="mt-1 text-sm text-indigo-100">
            সব টাস্ক পেজ, লেখা ও স্ক্রিনশট নিয়ন্ত্রণ করতে লগইন করুন
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="space-y-4 rounded-3xl border-2 border-indigo-200 bg-white p-6 shadow-xl"
        >
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <Mail className="h-4 w-4 text-indigo-600" />
              অ্যাডমিন ইমেইল
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="admin@example.com"
              className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/15"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <Lock className="h-4 w-4 text-indigo-600" />
              পাসওয়ার্ড
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/15"
            />
          </div>

          {errorMsg ? (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
              {errorMsg}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="cta-pill inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3.5 text-base font-bold text-white disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                যাচাই হচ্ছে...
              </>
            ) : (
              <span>লগইন করুন</span>
            )}
          </button>

          <div className="pt-2 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              ইউজার পেজে ফিরে যান
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
