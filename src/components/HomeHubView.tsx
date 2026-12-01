import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardList, Sparkles } from "lucide-react";
import type { PublicTaskPage, SiteSettings } from "@/types/task";
import { HighlightTitle } from "@/components/HighlightTitle";

const CARD_PALETTES = [
  {
    card: "bg-gradient-to-br from-blue-50 via-sky-50 to-blue-100/90 border-blue-500/80 border-b-4 border-b-blue-600",
    badge: "bg-blue-600",
    iconBox: "from-blue-500 to-blue-700 shadow-blue-500/35",
    chevron: "bg-blue-200/85 text-blue-700",
  },
  {
    card: "bg-gradient-to-br from-purple-50 via-fuchsia-50 to-purple-100/90 border-purple-500/80 border-b-4 border-b-purple-600",
    badge: "bg-purple-600",
    iconBox: "from-purple-500 to-violet-700 shadow-purple-500/35",
    chevron: "bg-purple-200/85 text-purple-700",
  },
  {
    card: "bg-gradient-to-br from-emerald-50 via-green-50 to-emerald-100/90 border-emerald-500/80 border-b-4 border-b-emerald-600",
    badge: "bg-emerald-600",
    iconBox: "from-emerald-500 to-green-700 shadow-emerald-500/35",
    chevron: "bg-emerald-200/85 text-emerald-700",
  },
];

interface HomeHubViewProps {
  settings: SiteSettings;
  tasks: PublicTaskPage[];
}

export function HomeHubView({ settings, tasks }: HomeHubViewProps) {
  return (
    <main className="min-h-screen px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-xl space-y-5">
        {/* Hero */}
        <section className="hero-banner relative overflow-hidden rounded-3xl p-6 text-center text-white sm:p-8">
          <div className="pointer-events-none absolute -left-10 -top-10 h-36 w-36 rounded-full bg-cyan-400/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -right-10 h-44 w-44 rounded-full bg-fuchsia-400/25 blur-2xl" />

          <div className="relative z-10 flex flex-col items-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-1 text-xs font-bold tracking-wide text-white shadow-md shadow-emerald-900/25 sm:text-sm">
              <CheckCircle2 className="h-4 w-4" />
              {settings.home_badge}
            </span>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              <HighlightTitle
                text={settings.home_title}
                highlight={settings.home_highlight}
              />
            </h1>

            <p className="mt-2 max-w-md text-sm font-medium text-blue-100 sm:text-base">
              {settings.home_subtitle}
            </p>
          </div>
        </section>

        {/* Active Tasks List */}
        {tasks.length === 0 ? (
          <section className="rounded-3xl border-2 border-indigo-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
              <ClipboardList className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              এখন কোনো অ্যাক্টিভ কাজ নেই
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              শীঘ্রই নতুন কাজ যুক্ত করা হবে।
            </p>
          </section>
        ) : (
          <section className="space-y-4">
            {tasks.map((task, idx) => {
              const palette = CARD_PALETTES[idx % CARD_PALETTES.length];
              return (
                <Link
                  key={task.id}
                  href={`/${task.slug}`}
                  className={`group flex items-center gap-4 rounded-2xl border-2 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${palette.card}`}
                >
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl font-extrabold text-white shadow-lg ${palette.iconBox}`}
                  >
                    {idx + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold text-white ${palette.badge}`}
                    >
                      <Sparkles className="h-3 w-3" />
                      {task.badge_text || `কাজ #${task.slug}`}
                    </span>
                    <h2 className="mt-1 truncate text-lg font-bold text-slate-900 sm:text-xl">
                      {task.title}
                    </h2>
                    {task.subtitle ? (
                      <p className="mt-0.5 line-clamp-2 text-sm text-slate-700">
                        {task.subtitle}
                      </p>
                    ) : null}
                  </div>

                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${palette.chevron}`}
                  >
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
