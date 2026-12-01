import { Database } from "lucide-react";

export function SchemaSetupNotice() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border-2 border-indigo-200 bg-white p-7 text-center shadow-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
          <Database className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          ডাটাবেস টেবিল সেটআপ বাকি আছে
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Supabase প্রজেক্ট কানেক্ট করা হয়েছে, এখন শুধু প্রজেক্টের{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-indigo-700">
            supabase/schema.sql
          </code>{" "}
          ফাইলটি Supabase Dashboard → SQL Editor-এ রান করলেই সাইট লাইভ হয়ে যাবে।
        </p>
      </div>
    </main>
  );
}
