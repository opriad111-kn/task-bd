"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type {
  SecretCodeMode,
  StepColor,
  StepIcon,
  TaskPage,
  TaskStep,
} from "@/types/task";

interface TaskEditorModalProps {
  task: TaskPage | null;
  suggestedSlug: string;
  suggestedOrder: number;
  onClose: () => void;
  onSaved: (saved: TaskPage, isNew: boolean) => void;
}

const DEFAULT_STEPS: TaskStep[] = [
  {
    badge: "ধাপ ১",
    title: "সাইন-আপ করে অ্যাকাউন্ট খুলুন",
    description: "নিজের নাম ও জিমেইল দিয়ে সাইন-আপ করুন, এরপর অ্যাকাউন্ট ওপেন হবে।",
    color: "blue",
    icon: "user",
  },
  {
    badge: "ধাপ ২",
    title: "সর্বপ্রথম কাজটি দেখুন",
    description: "নির্দেশনা ভালোভাবে পড়ে কাজটি শুরু করুন।",
    color: "purple",
    icon: "clipboard",
  },
  {
    badge: "ধাপ ৩",
    title: "সম্পূর্ণ কাজ শেষ করে স্ক্রিনশট দিন",
    description: "কাজ শেষ হলে সঠিক প্রুফ ও স্ক্রিনশট সাবমিট করুন।",
    color: "green",
    icon: "shield",
  },
];

export function TaskEditorModal({
  task,
  suggestedSlug,
  suggestedOrder,
  onClose,
  onSaved,
}: TaskEditorModalProps) {
  const isNew = !task;

  const [slug, setSlug] = useState(task?.slug ?? suggestedSlug);
  const [sortOrder, setSortOrder] = useState(task?.sort_order ?? suggestedOrder);
  const [isActive, setIsActive] = useState(task?.is_active ?? true);

  const [badgeText, setBadgeText] = useState(
    task?.badge_text ?? "রেজিস্ট্রেশন শুরু গাইড"
  );
  const [title, setTitle] = useState(task?.title ?? "কাজের ৩টি সহজ নিয়ম");
  const [highlightWord, setHighlightWord] = useState(
    task?.highlight_word ?? "৩টি"
  );
  const [subtitle, setSubtitle] = useState(
    task?.subtitle ?? "সঠিক পদ্ধতিতে কাজটি সম্পন্ন করুন"
  );

  const [instructionsTitle, setInstructionsTitle] = useState(
    task?.instructions_title ?? "কাজের নিয়মাবলী — যা যা করতে হবে"
  );
  const [steps, setSteps] = useState<TaskStep[]>(
    task?.steps?.length ? task.steps : DEFAULT_STEPS
  );

  const [warningText, setWarningText] = useState(
    task?.warning_text ??
      "১০০% সঠিকভাবে কাজটি গৃহীত হতে প্রতিটি নিয়ম মেনে সম্পূর্ণ কমপ্লিট করতে হবে।"
  );
  const [helperText, setHelperText] = useState(
    task?.helper_text ?? "👇 নিচের বাটন ক্লিক করলেই সরাসরি কাজের লিংকে যাবেন"
  );
  const [ctaText, setCtaText] = useState(task?.cta_text ?? "কাজ শুরু করুন");
  const [jobUrl, setJobUrl] = useState(task?.job_url ?? "");

  const [secretCodeMode, setSecretCodeMode] = useState<SecretCodeMode>(
    task?.secret_code_mode ?? "none"
  );
  const [secretCode, setSecretCode] = useState(task?.secret_code ?? "");
  const [secretCodeLabel, setSecretCodeLabel] = useState(
    task?.secret_code_label ?? "গোপন কোড (Secret Code)"
  );

  const [submitTitle, setSubmitTitle] = useState(
    task?.submit_title ?? "কাজের প্রুফ ও স্ক্রিনশট সাবমিট করুন"
  );
  const [workerFieldEnabled, setWorkerFieldEnabled] = useState(
    task?.worker_field_enabled ?? true
  );
  const [workerFieldRequired, setWorkerFieldRequired] = useState(
    task?.worker_field_required ?? true
  );
  const [workerFieldLabel, setWorkerFieldLabel] = useState(
    task?.worker_field_label ?? "আপনার সঠিক জিমেইল (Gmail)"
  );
  const [workerFieldPlaceholder, setWorkerFieldPlaceholder] = useState(
    task?.worker_field_placeholder ?? "example@gmail.com"
  );
  const [screenshotRequired, setScreenshotRequired] = useState(
    task?.screenshot_required ?? true
  );
  const [screenshotLabel, setScreenshotLabel] = useState(
    task?.screenshot_label ?? "কাজের স্ক্রিনশট আপলোড করুন"
  );
  const [screenshotHint, setScreenshotHint] = useState(
    task?.screenshot_hint ??
      "কাজটি সম্পূর্ণ শেষ করার পর কনফার্মেশন বা ড্যাশবোর্ডের স্পষ্ট স্ক্রিনশট তুলে এখানে জমা দিন।"
  );
  const [submitButtonText, setSubmitButtonText] = useState(
    task?.submit_button_text ?? "কাজ সম্পন্ন — সাবমিট করুন"
  );

  const [congratsTitle, setCongratsTitle] = useState(
    task?.congrats_title ?? "Congratulations!"
  );
  const [congratsSubtitle, setCongratsSubtitle] = useState(
    task?.congrats_subtitle ?? "TASK COMPLETED"
  );
  const [congratsMessage, setCongratsMessage] = useState(
    task?.congrats_message ??
      "Your work and screenshot proof have been submitted successfully. Thank you for completing the task accurately."
  );

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const addStep = () => {
    const colors: StepColor[] = ["blue", "purple", "green", "amber", "pink"];
    const icons: StepIcon[] = ["user", "clipboard", "shield", "link", "sparkles"];
    const nextIdx = steps.length;
    setSteps([
      ...steps,
      {
        badge: `ধাপ ${nextIdx + 1}`,
        title: "",
        description: "",
        color: colors[nextIdx % colors.length],
        icon: icons[nextIdx % icons.length],
      },
    ]);
  };

  const updateStep = (index: number, patch: Partial<TaskStep>) => {
    setSteps((prev) =>
      prev.map((step, i) => (i === index ? { ...step, ...patch } : step))
    );
  };

  const removeStep = (index: number) => {
    setSteps((prev) => prev.filter((_, i) => i !== index));
  };

  const moveStep = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    setSteps((prev) => {
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSaving(true);

    try {
      const payload = {
        slug,
        sort_order: sortOrder,
        is_active: isActive,
        badge_text: badgeText,
        title,
        highlight_word: highlightWord,
        subtitle,
        instructions_title: instructionsTitle,
        steps,
        warning_text: warningText,
        helper_text: helperText,
        cta_text: ctaText,
        job_url: jobUrl,
        secret_code_mode: secretCodeMode,
        secret_code: secretCode,
        secret_code_label: secretCodeLabel,
        submit_title: submitTitle,
        worker_field_enabled: workerFieldEnabled,
        worker_field_required: workerFieldRequired,
        worker_field_label: workerFieldLabel,
        worker_field_placeholder: workerFieldPlaceholder,
        screenshot_required: screenshotRequired,
        screenshot_label: screenshotLabel,
        screenshot_hint: screenshotHint,
        submit_button_text: submitButtonText,
        congrats_title: congratsTitle,
        congrats_subtitle: congratsSubtitle,
        congrats_message: congratsMessage,
      };

      const url = isNew ? "/api/admin/tasks" : `/api/admin/tasks/${task.id}`;
      const method = isNew ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as {
        task?: TaskPage;
        error?: string;
      };

      if (!res.ok || !data.task) {
        setErrorMsg(data.error || "সেভ করতে সমস্যা হয়েছে।");
        return;
      }

      onSaved(data.task, isNew);
    } catch {
      setErrorMsg("নেটওয়ার্ক সমস্যা হয়েছে।");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/65 p-3 backdrop-blur-sm sm:p-6">
      <div className="my-4 w-full max-w-3xl overflow-hidden rounded-3xl border border-indigo-200 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between bg-gradient-to-r from-indigo-900 via-violet-800 to-purple-800 px-6 py-4 text-white">
          <div>
            <h2 className="text-xl font-bold">
              {isNew ? "নতুন টাস্ক পেজ তৈরি করুন" : `টাস্ক এডিট (/ ${task.slug})`}
            </h2>
            <p className="text-xs text-indigo-100">
              পেজের প্রতিটি লেখা, ধাপ, গোপন কোড ও অভিনন্দন বার্তা এখান থেকে পরিবর্তন করুন
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6 p-5 sm:p-7">
          {/* Section 1: URL & Visibility */}
          <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="mb-3 text-sm font-extrabold text-indigo-900">
              ১. পেজ লিংক ও সিরিয়াল
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  পেজ নম্বর / URL Slug *
                </label>
                <div className="flex items-center rounded-xl border border-slate-300 bg-white px-3">
                  <span className="text-sm font-bold text-slate-400">/</span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    required
                    placeholder="1"
                    className="w-full px-1.5 py-2.5 font-mono text-sm font-bold text-slate-900 outline-none"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  যেমন: 1, 2, 3 দিলে লিংক হবে /{slug || "1"}
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  সিরিয়াল (Order)
                </label>
                <input
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-violet-500"
                />
              </div>

              <div className="flex items-center pt-4">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-5 w-5 accent-emerald-600"
                  />
                  পেজ চালু থাকবে (Active)
                </label>
              </div>
            </div>
          </section>

          {/* Section 2: Hero Texts */}
          <section className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4">
            <h3 className="mb-3 text-sm font-extrabold text-indigo-900">
              ২. উপরের ব্যানারের লেখা (Hero Section)
            </h3>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  সবুজ ব্যাজ টেক্সট
                </label>
                <input
                  type="text"
                  value={badgeText}
                  onChange={(e) => setBadgeText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  গোল্ডেন হাইলাইট শব্দ (শিরোনামের ভেতরের শব্দ)
                </label>
                <input
                  type="text"
                  value={highlightWord}
                  onChange={(e) => setHighlightWord(e.target.value)}
                  placeholder="যেমন: ৩টি"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  মূল শিরোনাম (Title) *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-violet-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  সাবটাইটেল (Subtitle)
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                />
              </div>
            </div>
          </section>

          {/* Section 3: Steps Builder */}
          <section className="rounded-2xl border border-purple-200 bg-purple-50/40 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-purple-950">
                ৩. কাজের নিয়মাবলী বক্স ({steps.length}টি ধাপ)
              </h3>
              <button
                type="button"
                onClick={addStep}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-purple-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-purple-700"
              >
                <Plus className="h-3.5 w-3.5" />
                নতুন ধাপ যোগ করুন
              </button>
            </div>

            <div className="mb-3">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                নিয়মাবলী বক্সের হেডিং (সব ধাপ এই ১টি বক্সেই থাকবে)
              </label>
              <input
                type="text"
                value={instructionsTitle}
                onChange={(e) => setInstructionsTitle(e.target.value)}
                placeholder="কাজের নিয়মাবলী — যা যা করতে হবে"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-purple-500"
              />
            </div>

            <div className="space-y-3">
              {steps.map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-purple-200 bg-white p-3.5 shadow-sm"
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-800">
                      কার্ড #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveStep(idx, -1)}
                        disabled={idx === 0}
                        className="cursor-pointer rounded-lg border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStep(idx, 1)}
                        disabled={idx === steps.length - 1}
                        className="cursor-pointer rounded-lg border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStep(idx)}
                        className="cursor-pointer rounded-lg border border-rose-200 p-1 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-3">
                    <input
                      type="text"
                      value={step.badge}
                      onChange={(e) => updateStep(idx, { badge: e.target.value })}
                      placeholder="ধাপ ১"
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold outline-none focus:border-purple-500"
                    />
                    <select
                      value={step.color}
                      onChange={(e) =>
                        updateStep(idx, { color: e.target.value as StepColor })
                      }
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold outline-none focus:border-purple-500"
                    >
                      <option value="blue">নীল কার্ড (Blue)</option>
                      <option value="purple">বেগুনি কার্ড (Purple)</option>
                      <option value="green">সবুজ কার্ড (Green)</option>
                      <option value="amber">হলুদ কার্ড (Amber)</option>
                      <option value="pink">গোলাপি কার্ড (Pink)</option>
                    </select>
                    <select
                      value={step.icon}
                      onChange={(e) =>
                        updateStep(idx, { icon: e.target.value as StepIcon })
                      }
                      className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold outline-none focus:border-purple-500"
                    >
                      <option value="user">আইকন: অ্যাকাউন্ট</option>
                      <option value="clipboard">আইকন: তালিকা</option>
                      <option value="shield">আইকন: শিল্ড/নিরাপদ</option>
                      <option value="link">আইকন: লিংক</option>
                      <option value="sparkles">আইকন: স্টার</option>
                      <option value="check">আইকন: টিক চিহ্ন</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    value={step.title}
                    onChange={(e) => updateStep(idx, { title: e.target.value })}
                    placeholder="ধাপের শিরোনাম..."
                    className="mt-2.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold outline-none focus:border-purple-500"
                  />
                  <textarea
                    rows={2}
                    value={step.description}
                    onChange={(e) => updateStep(idx, { description: e.target.value })}
                    placeholder="ধাপের বিস্তারিত বর্ণনা..."
                    className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-purple-500"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Section 4: Warning & Job Link */}
          <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4">
            <h3 className="mb-3 text-sm font-extrabold text-amber-950">
              ৪. সতর্কবার্তা ও কাজের মূল লিংক
            </h3>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  হলুদ সতর্কবার্তা বক্স (ফাঁকা রাখলে দেখাবে না)
                </label>
                <textarea
                  rows={2}
                  value={warningText}
                  onChange={(e) => setWarningText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  বাটনের উপরের ছোট লেখা
                </label>
                <input
                  type="text"
                  value={helperText}
                  onChange={(e) => setHelperText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  বাটন টেক্সট (যেমন: কাজ শুরু করুন)
                </label>
                <input
                  type="text"
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-amber-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  টার্গেট জব লিংক URL (https://...)
                </label>
                <input
                  type="url"
                  value={jobUrl}
                  onChange={(e) => setJobUrl(e.target.value)}
                  placeholder="https://example.com/offer-link"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-mono text-xs outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </section>

          {/* Section 5: Secret Code */}
          <section className="rounded-2xl border border-sky-200 bg-sky-50/40 p-4">
            <h3 className="mb-3 text-sm font-extrabold text-sky-950">
              ৫. গোপন কোড (Secret Code) সেটিংস
            </h3>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Secret Code মোড
                </label>
                <select
                  value={secretCodeMode}
                  onChange={(e) =>
                    setSecretCodeMode(e.target.value as SecretCodeMode)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-sky-500"
                >
                  <option value="none">কোনো গোপন কোড নেই</option>
                  <option value="display">
                    পেজে গোপন কোড দেখাবে (ইউজার কপি করে ব্যবহার করবে)
                  </option>
                  <option value="verify">
                    সাবমিটের সময় সঠিক গোপন কোড মিলতে হবে (Verify Code)
                  </option>
                  <option value="collect">
                    ইউজার কাজের থেকে পাওয়া যেকোনো কোড সাবমিট ফর্মে লিখবে
                  </option>
                </select>
              </div>

              {secretCodeMode !== "none" ? (
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    কোড বক্সের লেবেল
                  </label>
                  <input
                    type="text"
                    value={secretCodeLabel}
                    onChange={(e) => setSecretCodeLabel(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-500"
                  />
                </div>
              ) : null}

              {secretCodeMode === "display" || secretCodeMode === "verify" ? (
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    নির্ধারিত Secret Code
                  </label>
                  <input
                    type="text"
                    value={secretCode}
                    onChange={(e) => setSecretCode(e.target.value)}
                    placeholder="যেমন: TASK-9988"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm font-bold outline-none focus:border-sky-500"
                  />
                </div>
              ) : null}
            </div>
          </section>

          {/* Section 6: Proof Form & Full-Page Congrats */}
          <section className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
            <h3 className="mb-3 text-sm font-extrabold text-emerald-950">
              ৬. স্ক্রিনশট সাবমিট ফর্ম ও ফুল-পেজ অভিনন্দন (Congratulations)
            </h3>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  সাবমিট সেকশন হেডার
                </label>
                <input
                  type="text"
                  value={submitTitle}
                  onChange={(e) => setSubmitTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  সাবমিট বাটনের লেখা
                </label>
                <input
                  type="text"
                  value={submitButtonText}
                  onChange={(e) => setSubmitButtonText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex flex-wrap gap-5 sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={workerFieldEnabled}
                    onChange={(e) => setWorkerFieldEnabled(e.target.checked)}
                    className="h-4 w-4 accent-emerald-600"
                  />
                  নাম/ইমেইল ইনপুট ফিল্ড দেখাবে
                </label>
                {workerFieldEnabled ? (
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-800">
                    <input
                      type="checkbox"
                      checked={workerFieldRequired}
                      onChange={(e) => setWorkerFieldRequired(e.target.checked)}
                      className="h-4 w-4 accent-emerald-600"
                    />
                    নাম/ইমেইল দেওয়া বাধ্যতামূলক
                  </label>
                ) : null}
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={screenshotRequired}
                    onChange={(e) => setScreenshotRequired(e.target.checked)}
                    className="h-4 w-4 accent-emerald-600"
                  />
                  স্ক্রিনশট আপলোড বাধ্যতামূলক
                </label>
              </div>

              {workerFieldEnabled ? (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      নাম/ইমেইল ফিল্ডের লেবেল
                    </label>
                    <input
                      type="text"
                      value={workerFieldLabel}
                      onChange={(e) => setWorkerFieldLabel(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      ইনপুট Placeholder লেখা
                    </label>
                    <input
                      type="text"
                      value={workerFieldPlaceholder}
                      onChange={(e) => setWorkerFieldPlaceholder(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                </>
              ) : null}

              <div className="sm:col-span-2 border-t border-emerald-200/80 pt-3">
                <p className="mb-2 text-xs font-extrabold text-emerald-900">
                  স্ক্রিনশট আপলোড নির্দেশনা (কীসের স্ক্রিনশট দিতে হবে):
                </p>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  স্ক্রিনশট ফিল্ডের শিরোনাম (Label)
                </label>
                <input
                  type="text"
                  value={screenshotLabel}
                  onChange={(e) => setScreenshotLabel(e.target.value)}
                  placeholder="যেমন: সাইন-আপ ড্যাশবোর্ডের স্ক্রিনশট দিন"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-emerald-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  কীসের স্ক্রিনশট দিতে হবে — বিস্তারিত নির্দেশনা (ফাঁকা রাখলে দেখাবে না)
                </label>
                <textarea
                  rows={2}
                  value={screenshotHint}
                  onChange={(e) => setScreenshotHint(e.target.value)}
                  placeholder="যেমন: কাজ শেষ হওয়ার পর প্রোফাইল পেজ বা কনফার্মেশন মেসেজের পরিষ্কার স্ক্রিনশট আপলোড করুন।"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-2 border-t border-emerald-200/80 pt-3">
                <p className="mb-2 text-xs font-extrabold text-emerald-900">
                  সাবমিট করার পর ফুল-পেজ অভিনন্দন স্ক্রিনের লেখা:
                </p>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  অভিনন্দন ট্যাগ (Subtitle)
                </label>
                <input
                  type="text"
                  value={congratsSubtitle}
                  onChange={(e) => setCongratsSubtitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  বড় অভিনন্দন শিরোনাম (Title)
                </label>
                <input
                  type="text"
                  value={congratsTitle}
                  onChange={(e) => setCongratsTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold outline-none focus:border-emerald-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  অভিনন্দন বিস্তারিত বার্তা
                </label>
                <textarea
                  rows={2}
                  value={congratsMessage}
                  onChange={(e) => setCongratsMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </section>

          {errorMsg ? (
            <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
              {errorMsg}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cta-pill inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold text-white disabled:opacity-70"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  সেভ হচ্ছে...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isNew ? "টাস্ক পাবলিশ করুন" : "পরিবর্তন সেভ করুন"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
