"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Layers,
  Loader2,
  LogOut,
  Plus,
  Save,
  Settings,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { SiteSettings, SubmissionStatus, TaskPage, TaskSubmission } from "@/types/task";
import { TaskEditorModal } from "@/components/admin/TaskEditorModal";

interface AdminDashboardProps {
  initialTasks: TaskPage[];
  initialSubmissions: TaskSubmission[];
  initialSettings: SiteSettings;
  adminEmail: string;
}

type AdminTab = "tasks" | "submissions" | "settings";

export function AdminDashboard({
  initialTasks,
  initialSubmissions,
  initialSettings,
  adminEmail,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("tasks");
  const [tasks, setTasks] = useState<TaskPage[]>(initialTasks);
  const [submissions, setSubmissions] = useState<TaskSubmission[]>(initialSubmissions);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskPage | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const [filterSlug, setFilterSlug] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState("");

  const activeCount = tasks.filter((t) => t.is_active).length;
  const pendingCount = submissions.filter((s) => s.status === "pending").length;

  const getNextNumericSlug = () => {
    const nums = tasks
      .map((t) => Number.parseInt(t.slug, 10))
      .filter((n) => Number.isFinite(n) && n > 0);
    const maxNum = nums.length > 0 ? Math.max(...nums) : 0;
    return String(maxNum + 1);
  };

  const handleCopyUrl = async (slug: string) => {
    const url = `${window.location.origin}/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleToggleActive = async (task: TaskPage) => {
    const nextState = !task.is_active;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, is_active: nextState } : t))
    );
    const res = await fetch(`/api/admin/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: nextState }),
    });
    if (!res.ok) {
      setTasks((prev) =>
        prev.map((t) => (t.id === task.id ? { ...t, is_active: task.is_active } : t))
      );
    }
  };

  const handleDeleteTask = async (task: TaskPage) => {
    if (!window.confirm(`/${task.slug} টাস্কটি ও এর সব সাবমিশন মুছে ফেলতে চান?`)) {
      return;
    }
    const res = await fetch(`/api/admin/tasks/${task.id}`, { method: "DELETE" });
    if (res.ok) {
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      setSubmissions((prev) => prev.filter((s) => s.task_id !== task.id));
    }
  };

  const handleSubmissionStatus = async (id: string, status: SubmissionStatus) => {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status } : s))
    );
    await fetch(`/api/admin/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  };

  const handleDeleteSubmission = async (id: string) => {
    if (!window.confirm("এই সাবমিশন ও স্ক্রিনশটটি স্থায়ীভাবে মুছতে চান?")) {
      return;
    }
    const res = await fetch(`/api/admin/submissions/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSavedMsg("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json().catch(() => ({}))) as {
        settings?: SiteSettings;
      };
      if (res.ok && data.settings) {
        setSettings(data.settings);
        setSettingsSavedMsg("হোম পেজ সেটিংস সফলভাবে সেভ হয়েছে ✓");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  const filteredSubmissions = submissions.filter((s) => {
    if (filterSlug !== "all" && s.task_slug !== filterSlug) return false;
    if (filterStatus !== "all" && s.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="min-h-screen pb-14">
      {/* Top Navbar */}
      <header className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-violet-900 text-white shadow-lg">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <h1 className="text-xl font-bold sm:text-2xl">
              {settings.site_name || "TaskBD"} অ্যাডমিন প্যানেল
            </h1>
            <p className="text-xs text-indigo-200">{adminEmail}</p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/25"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              লাইভ সাইট দেখুন
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-500/90 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              লগআউট
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-4 pt-6">
        {/* Clean Stats (Zero balance/money clutter) */}
        <section className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-sky-100/70 p-4 shadow-sm">
            <p className="text-xs font-bold text-blue-700">অ্যাক্টিভ টাস্ক</p>
            <p className="mt-1 text-2xl font-extrabold text-blue-950 sm:text-3xl">
              {activeCount}{" "}
              <span className="text-sm font-semibold text-blue-600">
                / {tasks.length}
              </span>
            </p>
          </div>
          <div className="rounded-2xl border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-fuchsia-100/70 p-4 shadow-sm">
            <p className="text-xs font-bold text-purple-700">মোট সাবমিশন</p>
            <p className="mt-1 text-2xl font-extrabold text-purple-950 sm:text-3xl">
              {submissions.length}
            </p>
          </div>
          <div className="rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-green-100/70 p-4 shadow-sm">
            <p className="text-xs font-bold text-emerald-700">রিভিউ বাকি</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-950 sm:text-3xl">
              {pendingCount}
            </p>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-indigo-100 bg-white p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab("tasks")}
            className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              activeTab === "tasks"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Layers className="h-4 w-4" />
            টাস্ক পেজ ({tasks.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("submissions")}
            className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              activeTab === "submissions"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            স্ক্রিনশট সাবমিশন ({submissions.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("settings")}
            className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              activeTab === "settings"
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Settings className="h-4 w-4" />
            হোম পেজ সেটিংস
          </button>
        </div>

        {/* TAB 1: TASKS */}
        {activeTab === "tasks" ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  সব টাস্ক পেজ (/1, /2, /3...)
                </h2>
                <p className="text-xs text-slate-500">
                  যেকোনো টাস্কের প্রতিটি শব্দ, ধাপ, লিংক, গোপন কোড এবং অভিনন্দন পেজ এডিট করুন
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingTask(null);
                  setEditorOpen(true);
                }}
                className="cta-pill inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white"
              >
                <Plus className="h-4 w-4" />
                নতুন টাস্ক তৈরি করুন
              </button>
            </div>

            {tasks.length === 0 ? (
              <div className="rounded-3xl border-2 border-dashed border-indigo-200 bg-white p-10 text-center">
                <p className="text-base font-bold text-slate-700">
                  এখনো কোনো টাস্ক পেজ তৈরি করা হয়নি
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  উপরের &quot;নতুন টাস্ক তৈরি করুন&quot; বাটনে ক্লিক করে /1 তৈরি করুন
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => {
                  const taskSubs = submissions.filter(
                    (s) => s.task_id === task.id
                  ).length;

                  return (
                    <div
                      key={task.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-indigo-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-indigo-600 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                            /{task.slug}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              task.is_active
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {task.is_active ? "চালু আছে" : "বন্ধ"}
                          </span>
                          <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-800">
                            {task.steps.length}টি ধাপ
                          </span>
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                            {taskSubs}টি সাবমিশন
                          </span>
                          {task.secret_code_mode !== "none" ? (
                            <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-800">
                              Secret Code: {task.secret_code_mode}
                            </span>
                          ) : null}
                        </div>

                        <h3 className="truncate text-base font-bold text-slate-900">
                          {task.title}
                        </h3>
                        <p className="truncate text-xs text-slate-500">
                          {task.subtitle}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(task.slug)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                        >
                          {copiedSlug === task.slug ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              কপি হয়েছে
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              লিংক কপি
                            </>
                          )}
                        </button>

                        <Link
                          href={`/${task.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          দেখুন
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleToggleActive(task)}
                          className="cursor-pointer rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                        >
                          {task.is_active ? "বন্ধ করুন" : "চালু করুন"}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingTask(task);
                            setEditorOpen(true);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-violet-600 px-3 py-2 text-xs font-bold text-white hover:bg-violet-700"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          এডিট
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task)}
                          className="inline-flex cursor-pointer items-center rounded-xl bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ) : null}

        {/* TAB 2: SUBMISSIONS */}
        {activeTab === "submissions" ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">
                জমাকৃত প্রুফ ও স্ক্রিনশট
              </h2>
              <div className="flex flex-wrap gap-2">
                <select
                  value={filterSlug}
                  onChange={(e) => setFilterSlug(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold outline-none"
                >
                  <option value="all">সব টাস্ক</option>
                  {tasks.map((t) => (
                    <option key={t.id} value={t.slug}>
                      /{t.slug} — {t.title}
                    </option>
                  ))}
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold outline-none"
                >
                  <option value="all">সব স্ট্যাটাস</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>

            {filteredSubmissions.length === 0 ? (
              <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-white p-10 text-center text-sm font-semibold text-slate-500">
                কোনো সাবমিশন পাওয়া যায়নি।
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {filteredSubmissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-indigo-100 bg-white p-4 shadow-sm"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-lg bg-indigo-100 px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-800">
                          কাজ /{sub.task_slug}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            sub.status === "approved"
                              ? "bg-emerald-100 text-emerald-800"
                              : sub.status === "rejected"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {sub.status}
                        </span>
                      </div>

                      {sub.worker_info ? (
                        <p className="text-sm font-bold text-slate-900">
                          ইউজার: {sub.worker_info}
                        </p>
                      ) : null}

                      {sub.secret_code_entered ? (
                        <p className="text-xs font-semibold text-slate-700">
                          গোপন কোড:{" "}
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-indigo-700">
                            {sub.secret_code_entered}
                          </span>
                        </p>
                      ) : null}

                      <p className="text-[11px] text-slate-400">
                        {new Date(sub.created_at).toLocaleString("bn-BD")}
                      </p>

                      {sub.screenshot_url ? (
                        <button
                          type="button"
                          onClick={() => setLightboxUrl(sub.screenshot_url)}
                          className="group relative block w-full cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={sub.screenshot_url}
                            alt="Proof screenshot"
                            className="h-44 w-full object-cover transition group-hover:scale-[1.02]"
                          />
                          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-bold text-white">
                            <ImageIcon className="h-3 w-3" />
                            বড় করে দেখুন
                          </span>
                        </button>
                      ) : (
                        <div className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400">
                          স্ক্রিনশট নেই
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => handleSubmissionStatus(sub.id, "approved")}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSubmissionStatus(sub.id, "rejected")}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-amber-500 py-2 text-xs font-bold text-white hover:bg-amber-600"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSubmission(sub.id)}
                        className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* TAB 3: SITE SETTINGS */}
        {activeTab === "settings" ? (
          <section className="rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">
              হোম পেজ (/) ও সাইট সেটিংস
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              কেউ সরাসরি মূল ডোমেইনে ভিজিট করলে কী দেখাবে এখান থেকে নিয়ন্ত্রণ করুন
            </p>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    সাইটের নাম
                  </label>
                  <input
                    type="text"
                    value={settings.site_name}
                    onChange={(e) =>
                      setSettings({ ...settings, site_name: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    হোম পেজ মোড
                  </label>
                  <select
                    value={settings.home_mode}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        home_mode: e.target.value as "hub" | "redirect",
                      })
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold outline-none focus:border-violet-500"
                  >
                    <option value="hub">সব অ্যাক্টিভ কাজের তালিকা দেখাবে</option>
                    <option value="redirect">
                      সরাসরি নির্দিষ্ট টাস্ক পেজে নিয়ে যাবে
                    </option>
                  </select>
                </div>

                {settings.home_mode === "redirect" ? (
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      কোন টাস্ক পেজে রিডাইরেক্ট হবে? (যেমন: 1)
                    </label>
                    <input
                      type="text"
                      value={settings.redirect_slug}
                      onChange={(e) =>
                        setSettings({ ...settings, redirect_slug: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        হোম ব্যাজ টেক্সট
                      </label>
                      <input
                        type="text"
                        value={settings.home_badge}
                        onChange={(e) =>
                          setSettings({ ...settings, home_badge: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        হাইলাইট শব্দ
                      </label>
                      <input
                        type="text"
                        value={settings.home_highlight}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            home_highlight: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        হোম পেজের শিরোনাম
                      </label>
                      <input
                        type="text"
                        value={settings.home_title}
                        onChange={(e) =>
                          setSettings({ ...settings, home_title: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold outline-none focus:border-violet-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        হোম পেজের সাবটাইটেল
                      </label>
                      <input
                        type="text"
                        value={settings.home_subtitle}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            home_subtitle: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                      />
                    </div>
                  </>
                )}
              </div>

              {settingsSavedMsg ? (
                <p className="text-sm font-bold text-emerald-700">
                  {settingsSavedMsg}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={savingSettings}
                className="cta-pill inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white disabled:opacity-70"
              >
                {savingSettings ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                সেটিংস সেভ করুন
              </button>
            </form>
          </section>
        ) : null}
      </div>

      {/* Task Editor Modal */}
      {editorOpen ? (
        <TaskEditorModal
          task={editingTask}
          suggestedSlug={getNextNumericSlug()}
          suggestedOrder={tasks.length + 1}
          onClose={() => setEditorOpen(false)}
          onSaved={(saved, isNew) => {
            if (isNew) {
              setTasks((prev) =>
                [...prev, saved].sort((a, b) => a.sort_order - b.sort_order)
              );
            } else {
              setTasks((prev) =>
                prev
                  .map((t) => (t.id === saved.id ? saved : t))
                  .sort((a, b) => a.sort_order - b.sort_order)
              );
            }
            setEditorOpen(false);
          }}
        />
      ) : null}

      {/* Screenshot Lightbox */}
      {lightboxUrl ? (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 cursor-pointer rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxUrl}
            alt="Full proof screenshot"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-full rounded-2xl shadow-2xl"
          />
        </div>
      ) : null}
    </div>
  );
}
