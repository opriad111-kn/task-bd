"use client";

import Link from "next/link";
import { Award, CheckCircle2, Home, PartyPopper, Sparkles } from "lucide-react";

interface ConfettiCelebrationProps {
  title: string;
  subtitle: string;
  message: string;
  taskSlug: string;
  taskTitle: string;
  workerInfo?: string;
}

const CONFETTI_ITEMS = [
  { left: "4%", delay: "0s", duration: "4.6s", color: "bg-amber-300", size: "h-3 w-3 rounded-sm" },
  { left: "11%", delay: "0.7s", duration: "5.2s", color: "bg-pink-400", size: "h-2.5 w-4 rounded-full" },
  { left: "18%", delay: "1.4s", duration: "4.3s", color: "bg-emerald-400", size: "h-3 w-2 rounded-sm" },
  { left: "26%", delay: "0.3s", duration: "5.6s", color: "bg-cyan-300", size: "h-3 w-3 rounded-full" },
  { left: "34%", delay: "1.8s", duration: "4.8s", color: "bg-violet-300", size: "h-2.5 w-4 rounded-sm" },
  { left: "43%", delay: "0.9s", duration: "4.1s", color: "bg-yellow-300", size: "h-3.5 w-2 rounded-full" },
  { left: "52%", delay: "0.2s", duration: "5.0s", color: "bg-rose-400", size: "h-3 w-3 rounded-sm" },
  { left: "61%", delay: "1.2s", duration: "4.5s", color: "bg-lime-300", size: "h-2.5 w-3.5 rounded-full" },
  { left: "69%", delay: "0.5s", duration: "5.4s", color: "bg-sky-300", size: "h-3 w-2 rounded-sm" },
  { left: "77%", delay: "1.6s", duration: "4.2s", color: "bg-fuchsia-400", size: "h-3 w-3 rounded-full" },
  { left: "85%", delay: "0.8s", duration: "5.1s", color: "bg-amber-400", size: "h-2.5 w-4 rounded-sm" },
  { left: "93%", delay: "1.1s", duration: "4.7s", color: "bg-emerald-300", size: "h-3 w-3 rounded-full" },
];

export function ConfettiCelebration({
  title,
  subtitle,
  message,
  taskSlug,
  taskTitle,
  workerInfo,
}: ConfettiCelebrationProps) {
  return (
    <div className="fixed inset-0 z-50 flex min-h-screen flex-col items-center justify-center overflow-y-auto bg-[radial-gradient(circle_at_top,_#312e81_0%,_#1e1b4b_42%,_#064e3b_100%)] px-4 py-10 text-white">
      {/* Ambient glowing orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-fuchsia-500/25 blur-3xl" />
        <div className="absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-amber-300/15 blur-3xl" />

        {CONFETTI_ITEMS.map((item, idx) => (
          <span
            key={idx}
            style={{
              left: item.left,
              animationDelay: item.delay,
              animationDuration: item.duration,
            }}
            className={`animate-confetti absolute -top-6 opacity-90 ${item.color} ${item.size}`}
          />
        ))}
      </div>

      {/* Main full-page celebration card */}
      <div className="animate-pop-in relative z-10 w-full max-w-xl rounded-[2rem] border border-white/20 bg-white/10 p-7 text-center shadow-2xl backdrop-blur-xl sm:p-11">
        {/* Animated celebration icon */}
        <div className="relative mx-auto mb-6 flex h-28 w-28 items-center justify-center">
          <div className="animate-pulse-ring absolute inset-0 rounded-full bg-emerald-400/40" />
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-400 text-slate-950 shadow-[0_0_45px_rgba(52,211,153,0.7)]">
            <Award className="h-12 w-12" />
          </div>
          <span className="absolute -right-1 -top-1 flex h-9 w-9 items-center justify-center rounded-full bg-amber-300 text-slate-950 shadow-lg">
            <PartyPopper className="h-5 w-5" />
          </span>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-400/20 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200 sm:text-sm">
          <Sparkles className="h-4 w-4 text-amber-300" />
          {subtitle || "Congratulations!"}
        </div>

        <h1 className="mt-5 bg-gradient-to-r from-white via-amber-200 to-emerald-200 bg-clip-text text-3xl font-extrabold leading-tight text-transparent sm:text-5xl">
          {title || "অভিনন্দন! আপনার কাজ সম্পন্ন হয়েছে"}
        </h1>

        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-indigo-100 sm:text-lg">
          {message}
        </p>

        {/* Clean confirmation badge */}
        <div className="mt-7 rounded-2xl border border-white/15 bg-black/25 p-4 text-left sm:p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
            <div className="min-w-0 flex-1 space-y-1 text-sm">
              <p className="font-bold text-white">
                কাজ #{taskSlug} — {taskTitle}
              </p>
              {workerInfo ? (
                <p className="truncate text-indigo-200">জমাদানকারী: {workerInfo}</p>
              ) : null}
              <p className="text-xs font-medium text-emerald-300">
                স্ট্যাটাস: প্রুফ সফলভাবে জমা হয়েছে ✓
              </p>
            </div>
          </div>
        </div>

        <div className="mt-7 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/25"
          >
            <Home className="h-4 w-4" />
            হোম পেজে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
}
