import {
  CheckCircle2,
  ClipboardCheck,
  Rocket,
  ShieldCheck,
  Sparkles,
  UserPlus,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    step: "ধাপ ১",
    title: "সাইন-আপ করে অ্যাকাউন্ট খুলুন",
    description:
      "নিজের ইমেইল বা মোবাইল নম্বর দিয়ে দ্রুত ফ্রি অ্যাকাউন্ট তৈরি করুন এবং ড্যাশবোর্ডে প্রবেশ করুন।",
    icon: UserPlus,
    cardBg:
      "bg-gradient-to-br from-blue-50 via-sky-50 to-blue-100/80 border-blue-500/80 border-b-4 border-b-blue-600",
    badgeBg: "bg-blue-600",
    iconBg: "from-blue-500 to-blue-700 shadow-blue-500/35",
    titleColor: "text-blue-950",
    chevronColor: "bg-blue-200/80 text-blue-700",
  },
  {
    step: "ধাপ ২",
    title: "পছন্দের মাইক্রো টাস্ক দেখুন",
    description:
      "প্রতিদিনের নতুন কাজগুলো থেকে সহজ টাস্ক বেছে নিন এবং নির্দেশনা ভালোভাবে পড়ে নিন।",
    icon: ClipboardCheck,
    cardBg:
      "bg-gradient-to-br from-purple-50 via-fuchsia-50 to-purple-100/80 border-purple-500/80 border-b-4 border-b-purple-600",
    badgeBg: "bg-purple-600",
    iconBg: "from-purple-500 to-violet-700 shadow-purple-500/35",
    titleColor: "text-purple-950",
    chevronColor: "bg-purple-200/80 text-purple-700",
  },
  {
    step: "ধাপ ৩",
    title: "সঠিকভাবে কাজটি সম্পন্ন করুন",
    description:
      "নিয়ম মেনে কাজ শেষ করে প্রুফ সাবমিট করুন। অ্যাপ্রুভ হলেই সাথে সাথে ব্যালেন্স যোগ হবে।",
    icon: ShieldCheck,
    cardBg:
      "bg-gradient-to-br from-emerald-50 via-green-50 to-emerald-100/80 border-emerald-500/80 border-b-4 border-b-emerald-600",
    badgeBg: "bg-emerald-600",
    iconBg: "from-emerald-500 to-green-700 shadow-emerald-500/35",
    titleColor: "text-emerald-950",
    chevronColor: "bg-emerald-200/80 text-emerald-700",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-xl space-y-5">
        {/* Top Premium Hero Banner */}
        <section className="hero-banner relative overflow-hidden rounded-3xl p-6 text-center text-white sm:p-8">
          <div className="pointer-events-none absolute -left-10 -top-10 h-36 w-36 rounded-full bg-cyan-400/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -right-10 h-44 w-44 rounded-full bg-fuchsia-400/25 blur-2xl" />

          <div className="relative z-10 flex flex-col items-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-1 text-xs font-bold tracking-wide text-white shadow-md shadow-emerald-900/25 sm:text-sm">
              <CheckCircle2 className="h-4 w-4" />
              রেজিস্ট্রেশন শুরু গাইড • TaskBD
            </span>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              কাজের <span className="text-amber-300">৩টি</span> সহজ নিয়ম
            </h1>

            <p className="mt-2 max-w-md text-sm font-medium text-blue-100 sm:text-base">
              সঠিক পদ্ধতিতে কাজ শুরু করুন এবং ১০০% বিশ্বস্ত পেমেন্ট পান
            </p>
          </div>
        </section>

        {/* Step Cards */}
        <section className="space-y-4">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className={`group flex items-center gap-4 rounded-2xl border-2 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${item.cardBg}`}
              >
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${item.iconBg}`}
                >
                  <Icon className="h-7 w-7" />
                </div>

                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold text-white ${item.badgeBg}`}
                  >
                    {item.step}
                  </span>
                  <h2
                    className={`mt-1 text-lg font-bold leading-snug sm:text-xl ${item.titleColor}`}
                  >
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-sm leading-relaxed text-slate-700">
                    {item.description}
                  </p>
                </div>

                <div
                  className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-full sm:flex ${item.chevronColor}`}
                >
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            );
          })}
        </section>

        {/* Warning / Trust Banner */}
        <section className="flex items-center gap-3.5 rounded-2xl border-2 border-amber-400 border-b-4 border-b-amber-500 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-100/90 p-4 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold leading-relaxed text-slate-800 sm:text-base">
            <span className="font-bold text-rose-600">১০০% পেমেন্ট</span> পেতে
            নিয়ম মেনে কাজ করুন এবং প্রতিটি টাস্কের সঠিক প্রুফ সাবমিট করুন।
          </p>
        </section>

        {/* Bottom CTA */}
        <div className="pt-2 text-center">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-100/80 px-4 py-1.5 text-xs font-semibold text-indigo-800 sm:text-sm">
            <Sparkles className="h-4 w-4 text-violet-600" />
            সেটআপ সম্পূর্ণ — এখন আপনার নির্দেশনা অনুযায়ী পূর্ণ সাইট তৈরি হবে
          </div>

          <button
            type="button"
            className="cta-pill inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-8 py-4 text-lg font-bold text-white sm:text-xl"
          >
            <Rocket className="h-6 w-6" />
            <span>কাজ শুরু করুন</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </main>
  );
}
