import { Database, KeyRound } from "lucide-react";

interface SchemaSetupNoticeProps {
  missingEnv?: string[];
}

export function SchemaSetupNotice({ missingEnv = [] }: SchemaSetupNoticeProps) {
  const isEnvMissing = missingEnv.length > 0;

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border-2 border-indigo-200 bg-white p-7 text-center shadow-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
          {isEnvMissing ? (
            <KeyRound className="h-8 w-8" />
          ) : (
            <Database className="h-8 w-8" />
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          {isEnvMissing
            ? "Vercel Environment Variables সেটআপ বাকি আছে"
            : "Supabase ডাটাবেস টেবিল সেটআপ বাকি আছে"}
        </h1>

        {isEnvMissing ? (
          <div className="mt-3 space-y-3 text-left text-sm text-slate-600">
            <p className="text-center leading-relaxed">
              Vercel প্রজেক্টের <strong>Settings → Environment Variables</strong>{" "}
              এ গিয়ে নিচের Key গুলো যোগ করে <strong>Redeploy</strong> করুন:
            </p>
            <ul className="space-y-1.5 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 font-mono text-xs font-bold text-indigo-900">
              {missingEnv.map((envKey) => (
                <li key={envKey}>• {envKey}</li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Supabase প্রজেক্ট কানেক্ট করা হয়েছে, এখন শুধু{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-indigo-700">
              supabase/schema.sql
            </code>{" "}
            ফাইলটি Supabase Dashboard → SQL Editor-এ রান করলেই সাইট চালু হয়ে যাবে।
          </p>
        )}
      </div>
    </main>
  );
}
