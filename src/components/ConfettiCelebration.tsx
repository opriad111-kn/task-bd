"use client";

import Link from "next/link";
import { CheckCircle2, Trophy } from "lucide-react";

interface ConfettiCelebrationProps {
  title: string;
  subtitle: string;
  message: string;
  taskSlug: string;
  taskTitle: string;
  workerInfo?: string;
}

export function ConfettiCelebration({
  title,
  subtitle,
  message,
  taskSlug,
  workerInfo,
}: ConfettiCelebrationProps) {
  const displaySubtitle = subtitle.trim() || "TASK COMPLETED";
  const displayTitle = title.trim() || "Congratulations!";
  const displayMessage =
    message.trim() ||
    "Your work and screenshot proof have been submitted successfully. Thank you for completing the task accurately.";

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto bg-[radial-gradient(circle_at_top,_#312e81_0%,_#1e1b4b_45%,_#064e3b_100%)] px-4 py-8 text-white">
      {/* Subtle ambient glow (no scattered dots or clutter) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-80 w-80 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-emerald-400/20 blur-3xl" />
      </div>

      {/* Centered full-page celebration card */}
      <div className="animate-pop-in relative z-10 m-auto w-full max-w-lg rounded-[2rem] border border-white/20 bg-white/10 p-7 text-center shadow-2xl backdrop-blur-xl sm:p-10">
        {/* Clean, bold Congratulations Icon */}
        <div className="relative mx-auto mb-6 flex h-28 w-28 items-center justify-center">
          <div className="animate-pulse-ring absolute inset-0 rounded-full bg-emerald-400/35" />
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-emerald-400 to-teal-400 text-slate-950 shadow-[0_0_50px_rgba(52,211,153,0.65)]">
            <Trophy className="h-12 w-12 stroke-[2.2]" />
          </div>
        </div>

        <div className="inline-block rounded-full border border-emerald-300/40 bg-emerald-400/20 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-emerald-200 sm:text-sm">
          {displaySubtitle}
        </div>

        <h1 className="mt-5 bg-gradient-to-r from-white via-amber-200 to-emerald-200 bg-clip-text text-4xl font-extrabold leading-tight tracking-tight text-transparent sm:text-5xl">
          {displayTitle}
        </h1>

        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-indigo-100 sm:text-lg">
          {displayMessage}
        </p>

        {/* Clean English submission confirmation */}
        <div className="mt-7 rounded-2xl border border-white/15 bg-black/25 p-4 text-left sm:p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
            <div className="min-w-0 flex-1 space-y-1 text-sm">
              <p className="font-bold text-white">Task #{taskSlug}</p>
              {workerInfo ? (
                <p className="truncate text-indigo-200">
                  Submitted by: {workerInfo}
                </p>
              ) : null}
              <p className="text-xs font-semibold text-emerald-300">
                Status: Submitted Successfully
              </p>
            </div>
          </div>
        </div>

        <div className="mt-7 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/15 px-7 py-3 text-sm font-bold text-white transition hover:bg-white/25"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
