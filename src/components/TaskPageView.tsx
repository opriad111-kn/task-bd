"use client";

import { useState, useRef, type FormEvent, type ChangeEvent } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ImagePlus,
  Info,
  KeyRound,
  Link2,
  ListChecks,
  Loader2,
  Rocket,
  ShieldCheck,
  Sparkles,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import type { PublicTaskPage, StepColor, StepIcon } from "@/types/task";
import { HighlightTitle } from "@/components/HighlightTitle";
import { ConfettiCelebration } from "@/components/ConfettiCelebration";
import {
  validateSecretCodeInput,
  validateWorkerInfo,
} from "@/lib/validation";

const STEP_COLOR_STYLES: Record<
  StepColor,
  {
    row: string;
    badge: string;
    iconBox: string;
    title: string;
  }
> = {
  blue: {
    row: "bg-gradient-to-r from-blue-50/90 via-sky-50/80 to-blue-100/60 border-blue-200/90",
    badge: "bg-blue-600",
    iconBox: "from-blue-500 to-blue-700 shadow-blue-500/30",
    title: "text-blue-950",
  },
  purple: {
    row: "bg-gradient-to-r from-purple-50/90 via-fuchsia-50/80 to-purple-100/60 border-purple-200/90",
    badge: "bg-purple-600",
    iconBox: "from-purple-500 to-violet-700 shadow-purple-500/30",
    title: "text-purple-950",
  },
  green: {
    row: "bg-gradient-to-r from-emerald-50/90 via-green-50/80 to-emerald-100/60 border-emerald-200/90",
    badge: "bg-emerald-600",
    iconBox: "from-emerald-500 to-green-700 shadow-emerald-500/30",
    title: "text-emerald-950",
  },
  amber: {
    row: "bg-gradient-to-r from-amber-50/90 via-yellow-50/80 to-amber-100/60 border-amber-200/90",
    badge: "bg-amber-600",
    iconBox: "from-amber-500 to-orange-600 shadow-amber-500/30",
    title: "text-amber-950",
  },
  pink: {
    row: "bg-gradient-to-r from-pink-50/90 via-rose-50/80 to-pink-100/60 border-pink-200/90",
    badge: "bg-pink-600",
    iconBox: "from-pink-500 to-rose-600 shadow-pink-500/30",
    title: "text-rose-950",
  },
};

function renderStepIcon(icon: StepIcon) {
  switch (icon) {
    case "user":
      return UserPlus;
    case "clipboard":
      return ClipboardCheck;
    case "shield":
      return ShieldCheck;
    case "link":
      return Link2;
    case "sparkles":
      return Sparkles;
    case "check":
      return CheckCircle2;
    default:
      return ClipboardCheck;
  }
}

interface TaskPageViewProps {
  task: PublicTaskPage;
}

export function TaskPageView({ task }: TaskPageViewProps) {
  const [workerInfo, setWorkerInfo] = useState("");
  const [secretCodeInput, setSecretCodeInput] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!task.is_active) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border-2 border-amber-300 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            এই কাজটি সাময়িকভাবে বন্ধ আছে
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            অ্যাডমিন কাজটি পুনরায় চালু করলে আবার এই পেজে কাজ করতে পারবেন।
          </p>
        </div>
      </main>
    );
  }

  if (submitted) {
    return (
      <ConfettiCelebration
        title={task.congrats_title}
        subtitle={task.congrats_subtitle}
        message={task.congrats_message}
        taskSlug={task.slug}
        taskTitle={task.title}
        workerInfo={workerInfo.trim()}
      />
    );
  }

  const handleCopyCode = async () => {
    if (!task.secret_code) return;
    try {
      await navigator.clipboard.writeText(task.secret_code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setErrorMsg("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("শুধুমাত্র ছবির ফাইল (PNG, JPG, WEBP) আপলোড করুন।");
      return;
    }

    if (file.size < 1024) {
      setErrorMsg("সঠিক ও স্পষ্ট স্ক্রিনশট আপলোড করুন।");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("স্ক্রিনশট ফাইল ৫ মেগাবাইটের (5MB) কম হতে হবে।");
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setScreenshotFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearScreenshot = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setScreenshotFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (task.worker_field_enabled) {
      const workerErr = validateWorkerInfo(
        workerInfo,
        task.worker_field_label,
        task.worker_field_required
      );
      if (workerErr) {
        setErrorMsg(workerErr);
        return;
      }
    }

    if (
      task.secret_code_mode === "verify" ||
      task.secret_code_mode === "collect"
    ) {
      const codeErr = validateSecretCodeInput(
        secretCodeInput,
        task.secret_code_mode === "verify" ? "collect" : task.secret_code_mode,
        "",
        task.secret_code_label
      );
      if (codeErr) {
        setErrorMsg(codeErr);
        return;
      }
    }

    if (task.screenshot_required && !screenshotFile) {
      setErrorMsg("অনুগ্রহ করে কাজের প্রুফ স্ক্রিনশট আপলোড করুন।");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("slug", task.slug);
      formData.append("workerInfo", workerInfo.trim());
      formData.append("secretCode", secretCodeInput.trim());
      if (screenshotFile) {
        formData.append("screenshot", screenshotFile);
      }

      const res = await fetch("/api/submit", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        ok?: boolean;
      };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "সঠিক তথ্য দিন। সাবমিট সম্পন্ন হয়নি।");
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg("নেটওয়ার্ক সমস্যা হয়েছে। ইন্টারনেট সংযোগ চেক করে আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

  const showSecretCodeInput =
    task.secret_code_mode === "verify" || task.secret_code_mode === "collect";

  const hasInstructions = task.steps.length > 0 || Boolean(task.warning_text);

  return (
    <main className="min-h-screen px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-xl space-y-5">
        {/* Top Premium Hero Banner */}
        <section className="hero-banner relative overflow-hidden rounded-3xl p-6 text-center text-white sm:p-8">
          <div className="pointer-events-none absolute -left-10 -top-10 h-36 w-36 rounded-full bg-cyan-400/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -right-10 h-44 w-44 rounded-full bg-fuchsia-400/25 blur-2xl" />

          <div className="relative z-10 flex flex-col items-center">
            {task.badge_text ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-1 text-xs font-bold tracking-wide text-white shadow-md shadow-emerald-900/25 sm:text-sm">
                <CheckCircle2 className="h-4 w-4" />
                {task.badge_text}
              </span>
            ) : null}

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              <HighlightTitle text={task.title} highlight={task.highlight_word} />
            </h1>

            {task.subtitle ? (
              <p className="mt-2 max-w-md text-sm font-medium text-blue-100 sm:text-base">
                {task.subtitle}
              </p>
            ) : null}
          </div>
        </section>

        {/* ONE Unified User-Friendly Instructions Box (All steps + warning inside 1 card) */}
        {hasInstructions ? (
          <section className="overflow-hidden rounded-3xl border-2 border-indigo-200/90 bg-white shadow-xl shadow-indigo-950/5">
            <div className="flex items-center justify-between gap-2 border-b border-indigo-100 bg-gradient-to-r from-indigo-50 via-violet-50 to-sky-50 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                  <ListChecks className="h-4 w-4" />
                </div>
                <h2 className="text-base font-bold text-indigo-950 sm:text-lg">
                  {task.instructions_title || "কাজের নিয়মাবলী — যা যা করতে হবে"}
                </h2>
              </div>
              {task.steps.length > 0 ? (
                <span className="shrink-0 rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-bold text-indigo-800">
                  {task.steps.length}টি ধাপ
                </span>
              ) : null}
            </div>

            <div className="space-y-3 p-4 sm:p-5">
              {task.steps.map((item, idx) => {
                const style = STEP_COLOR_STYLES[item.color] || STEP_COLOR_STYLES.blue;
                const Icon = renderStepIcon(item.icon);
                return (
                  <div
                    key={`${item.badge}-${idx}`}
                    className={`flex items-start gap-3.5 rounded-2xl border p-3.5 transition ${style.row}`}
                  >
                    <div
                      className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md sm:h-12 sm:w-12 ${style.iconBox}`}
                    >
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>

                    <div className="min-w-0 flex-1">
                      {item.badge ? (
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white ${style.badge}`}
                        >
                          {item.badge}
                        </span>
                      ) : null}
                      <h3
                        className={`mt-1 text-base font-bold leading-snug sm:text-lg ${style.title}`}
                      >
                        {item.title}
                      </h3>
                      {item.description ? (
                        <p className="mt-0.5 text-sm leading-relaxed text-slate-700">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  </div>
                );
              })}

              {task.warning_text ? (
                <div className="flex items-center gap-3 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-100/90 p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-sm">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-semibold leading-relaxed text-slate-800">
                    {task.warning_text}
                  </p>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* Secret Code Display Box */}
        {task.secret_code_mode === "display" && task.secret_code ? (
          <section className="rounded-2xl border-2 border-indigo-400/80 border-b-4 border-b-indigo-600 bg-gradient-to-r from-indigo-50 via-violet-50 to-purple-50 p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-indigo-700">
                    {task.secret_code_label || "গোপন কোড (Secret Code)"}
                  </p>
                  <p className="font-mono text-lg font-extrabold tracking-wider text-slate-900">
                    {task.secret_code}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow transition hover:bg-indigo-700"
              >
                {copiedCode ? (
                  <>
                    <Check className="h-4 w-4" />
                    কপি হয়েছে
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    কোড কপি করুন
                  </>
                )}
              </button>
            </div>
          </section>
        ) : null}

        {/* Job Action Link CTA */}
        {task.job_url ? (
          <section className="pt-1 text-center">
            {task.helper_text ? (
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-100/90 px-4 py-1.5 text-xs font-semibold text-indigo-800 sm:text-sm">
                <span>{task.helper_text}</span>
              </div>
            ) : null}

            <a
              href={task.job_url}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-pill inline-flex w-full items-center justify-center gap-2.5 rounded-full px-8 py-4 text-lg font-bold text-white sm:text-xl"
            >
              <Rocket className="h-6 w-6" />
              <span>{task.cta_text || "কাজ শুরু করুন"}</span>
            </a>
          </section>
        ) : null}

        {/* Proof & Screenshot Submission Form */}
        <section className="overflow-hidden rounded-3xl border-2 border-indigo-200/90 bg-white shadow-xl shadow-indigo-950/5">
          <div className="bg-gradient-to-r from-indigo-900 via-violet-800 to-purple-800 px-6 py-4 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <Upload className="h-5 w-5 text-amber-300" />
              </div>
              <div>
                <h2 className="text-lg font-bold leading-snug sm:text-xl">
                  {task.submit_title || "কাজের প্রুফ ও স্ক্রিনশট সাবমিট করুন"}
                </h2>
                <p className="text-xs text-indigo-100">
                  সঠিক তথ্য ও স্ক্রিনশট ছাড়া কাজ সম্পন্ন হবে না
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
            {task.worker_field_enabled ? (
              <div>
                <label className="mb-1.5 block text-sm font-bold text-slate-800">
                  {task.worker_field_label}
                  {task.worker_field_required ? (
                    <span className="ml-1 text-rose-500">*</span>
                  ) : null}
                </label>
                <input
                  type="text"
                  value={workerInfo}
                  onChange={(e) => setWorkerInfo(e.target.value)}
                  placeholder={task.worker_field_placeholder}
                  required={task.worker_field_required}
                  className="w-full rounded-xl border-2 border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/15"
                />
              </div>
            ) : null}

            {showSecretCodeInput ? (
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-800">
                  <KeyRound className="h-4 w-4 text-violet-600" />
                  {task.secret_code_label || "গোপন কোড (Secret Code)"}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={secretCodeInput}
                  onChange={(e) => setSecretCodeInput(e.target.value)}
                  placeholder="কাজ থেকে প্রাপ্ত সঠিক গোপন কোড লিখুন..."
                  required
                  className="w-full rounded-xl border-2 border-slate-200 bg-slate-50/70 px-4 py-3 font-mono text-sm font-semibold text-slate-900 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-500/15"
                />
              </div>
            ) : null}

            {/* Screenshot Dropzone + Admin-editable "What screenshot to submit" */}
            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-800">
                {task.screenshot_label || "কাজের স্ক্রিনশট আপলোড করুন"}
                {task.screenshot_required ? (
                  <span className="ml-1 text-rose-500">*</span>
                ) : (
                  <span className="ml-1 text-xs font-medium text-slate-500">(ঐচ্ছিক)</span>
                )}
              </label>

              {task.screenshot_hint ? (
                <div className="mb-2.5 flex items-start gap-2 rounded-xl border border-indigo-200 bg-indigo-50/85 px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-indigo-950 sm:text-sm">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                  <span>{task.screenshot_hint}</span>
                </div>
              ) : null}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />

              {previewUrl ? (
                <div className="relative overflow-hidden rounded-2xl border-2 border-emerald-400 bg-slate-950/5 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Screenshot preview"
                    className="max-h-72 w-full rounded-xl object-contain"
                  />
                  <button
                    type="button"
                    onClick={clearScreenshot}
                    className="absolute right-4 top-4 inline-flex cursor-pointer items-center gap-1 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-bold text-white shadow-lg transition hover:bg-rose-700"
                  >
                    <X className="h-3.5 w-3.5" />
                    বাদ দিন
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-300 bg-gradient-to-b from-violet-50/70 to-indigo-50/50 px-4 py-7 text-center transition hover:border-violet-500 hover:bg-violet-50"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                    <ImagePlus className="h-6 w-6" />
                  </div>
                  <p className="mt-2.5 text-sm font-bold text-slate-800">
                    এখানে ক্লিক করে স্ক্রিনশট সিলেক্ট করুন
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    PNG, JPG বা WEBP (সর্বোচ্চ 5MB)
                  </p>
                </button>
              )}
            </div>

            {errorMsg ? (
              <div className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="submit-pill inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-bold text-white disabled:cursor-not-allowed disabled:opacity-70 sm:text-lg"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>সাবমিট হচ্ছে...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5" />
                  <span>{task.submit_button_text || "কাজ সম্পন্ন — সাবমিট করুন"}</span>
                </>
              )}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
