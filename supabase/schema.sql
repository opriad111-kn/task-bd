-- TaskBD Micro-Task Platform Schema
-- Run this once in Supabase Dashboard -> SQL Editor

create extension if not exists pgcrypto;

-- 1. Site Settings (Controls root "/" hub or redirect behavior)
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  site_name text not null default 'TaskBD',
  home_badge text not null default 'অফিসিয়াল কাজের তালিকা',
  home_title text not null default 'আজকের সহজ টাস্কসমূহ',
  home_highlight text not null default 'সহজ',
  home_subtitle text not null default 'নিচের যেকোনো কাজ বেছে নিয়ে নিয়ম মেনে সম্পন্ন করুন এবং স্ক্রিনশট সাবমিট করুন',
  home_mode text not null default 'hub' check (home_mode in ('hub', 'redirect')),
  redirect_slug text not null default '1',
  updated_at timestamptz not null default now()
);

-- 2. Dynamic Task Pages (/1, /2, /3, ...)
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  sort_order int not null default 1,
  is_active boolean not null default true,
  badge_text text not null default 'রেজিস্ট্রেশন শুরু গাইড',
  title text not null default 'কাজের ৩টি সহজ নিয়ম',
  highlight_word text not null default '৩টি',
  subtitle text not null default 'সঠিক পদ্ধতিতে কোড লিখে নিন এবং কাজ করুন',
  steps jsonb not null default '[]'::jsonb,
  warning_text text not null default '১০০% সঠিকভাবে কাজটি গৃহীত হতে নিচের প্রতিটি নিয়ম মেনে কাজ সম্পূর্ণ করুন।',
  helper_text text not null default '👇 নিচের বাটন ক্লিক করলেই সরাসরি কাজের লিংকে যাবেন',
  cta_text text not null default 'কাজ শুরু করুন',
  job_url text not null default '',
  secret_code_mode text not null default 'none' check (secret_code_mode in ('none', 'display', 'verify', 'collect')),
  secret_code text not null default '',
  secret_code_label text not null default 'গোপন কোড (Secret Code)',
  submit_title text not null default 'কাজের প্রুফ ও স্ক্রিনশট সাবমিট করুন',
  worker_field_enabled boolean not null default true,
  worker_field_required boolean not null default true,
  worker_field_label text not null default 'আপনার নাম বা জিমেইল',
  worker_field_placeholder text not null default 'যেমন: Rahim / example@gmail.com',
  screenshot_required boolean not null default true,
  submit_button_text text not null default 'কাজ সম্পন্ন — সাবমিট করুন',
  congrats_title text not null default 'অভিনন্দন! আপনার কাজ সম্পন্ন হয়েছে',
  congrats_subtitle text not null default 'Congratulations! Task Submitted',
  congrats_message text not null default 'আপনার কাজের স্ক্রিনশট ও তথ্য সফলভাবে জমা হয়েছে। নিয়ম মেনে কাজ করার জন্য অসংখ্য ধন্যবাদ!',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tasks_slug on public.tasks (slug);
create index if not exists idx_tasks_active_order on public.tasks (is_active, sort_order);

-- 3. Proof Submissions
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  task_slug text not null,
  worker_info text not null default '',
  secret_code_entered text not null default '',
  screenshot_url text not null default '',
  screenshot_path text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists idx_submissions_task_id on public.submissions (task_id, created_at desc);
create index if not exists idx_submissions_status on public.submissions (status, created_at desc);

-- 4. Enable Row Level Security (Server routes handle public/admin access cleanly via service_role)
alter table public.site_settings enable row level security;
alter table public.tasks enable row level security;
alter table public.submissions enable row level security;

-- Revoke direct anon REST access so secret_code and submissions cannot be scraped
revoke all on public.site_settings from anon, authenticated;
revoke all on public.tasks from anon, authenticated;
revoke all on public.submissions from anon, authenticated;

-- 5. Storage bucket for proof screenshots (public read for admin/view, upload controlled via server API)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'task-screenshots',
  'task-screenshots',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- 6. Default Site Settings Row
insert into public.site_settings (id)
values (1)
on conflict (id) do nothing;

-- 7. Starter Sample Tasks (/1, /2, /3)
insert into public.tasks (
  slug,
  sort_order,
  is_active,
  badge_text,
  title,
  highlight_word,
  subtitle,
  steps,
  warning_text,
  helper_text,
  cta_text,
  job_url,
  secret_code_mode,
  secret_code,
  secret_code_label
)
values
(
  '1',
  1,
  true,
  'রেজিস্ট্রেশন শুরু গাইড',
  'কাজের ৩টি সহজ নিয়ম',
  '৩টি',
  'সঠিক পদ্ধতিতে কোড লিখে নিন এবং কাজ করুন',
  '[
    {
      "badge": "ধাপ ১",
      "title": "সাইন-আপ করে অ্যাকাউন্ট খুলুন",
      "description": "নিজের নাম ও জিমেইল দিয়ে সাইন-আপ করুন, এরপর অ্যাকাউন্ট ওপেন হবে।",
      "color": "blue",
      "icon": "user"
    },
    {
      "badge": "ধাপ ২",
      "title": "সর্বপ্রথম (১ নম্বর কাজ) দেখুন",
      "description": "আপনার কাজের তালিকা থেকে ১ নম্বর কাজটি ভালোভাবে দেখে নিন এবং ওটাতে ক্লিক করুন।",
      "color": "purple",
      "icon": "clipboard"
    },
    {
      "badge": "ধাপ ৩",
      "title": "১ নম্বর কাজটি সম্পূর্ণ কমপ্লিট করুন",
      "description": "কাজের নিয়মটা ভালোভাবে পড়ে শুরু থেকে শেষ পর্যন্ত পুরো কাজটি কমপ্লিট করে স্ক্রিনশট সাবমিট করুন।",
      "color": "green",
      "icon": "shield"
    }
  ]'::jsonb,
  '১০০% সফলভাবে কাজ সম্পন্ন করতে এই ৩টি নিয়ম মেনে পুরো কাজটি অবশ্যই কমপ্লিট করতে হবে।',
  '👇 নিচের বাটন ক্লিক করলেই সরাসরি কাজের লিংকে যাবেন',
  'কাজ শুরু করুন',
  'https://example.com',
  'collect',
  '',
  'গোপন কোড (Secret Code)'
),
(
  '2',
  2,
  true,
  '২ নম্বর টাস্ক গাইড',
  'কাজের ৩টি সহজ ধাপ',
  '৩টি',
  'নির্দেশনা মেনে ২ নম্বর কাজটি সম্পন্ন করুন',
  '[
    {
      "badge": "ধাপ ১",
      "title": "লিংকে প্রবেশ করে রেজিস্ট্রেশন করুন",
      "description": "সঠিক ইমেইল বা মোবাইল নম্বর ব্যবহার করে নতুন অ্যাকাউন্ট তৈরি করুন।",
      "color": "blue",
      "icon": "user"
    },
    {
      "badge": "ধাপ ২",
      "title": "ভেরিফিকেশন ও পেজ ভিজিট করুন",
      "description": "অ্যাকাউন্ট ভেরিফাই করে নির্দেশনা অনুযায়ী ১-২ মিনিট পেজটি ভিজিট করুন।",
      "color": "purple",
      "icon": "clipboard"
    },
    {
      "badge": "ধাপ ৩",
      "title": "স্ক্রিনশট তুলে জমা দিন",
      "description": "কাজ শেষ হওয়ার পর প্রুফ স্ক্রিনশট তুলে নিচের ফর্মে আপলোড করুন।",
      "color": "green",
      "icon": "shield"
    }
  ]'::jsonb,
  'ভুল বা অসম্পূর্ণ স্ক্রিনশট দিলে কাজটি বাতিল হতে পারে। সঠিক স্ক্রিনশট জমা দিন।',
  '👇 নিচের বাটন ক্লিক করলেই ২ নম্বর কাজের লিংকে যাবেন',
  '২ নম্বর কাজ শুরু করুন',
  'https://example.com',
  'none',
  '',
  'গোপন কোড (Secret Code)'
),
(
  '3',
  3,
  true,
  '৩ নম্বর স্পেশাল কাজ',
  'কাজের ৩টি সহজ নিয়ম',
  '৩টি',
  'গোপন কোডসহ ৩ নম্বর কাজটি সম্পন্ন করুন',
  '[
    {
      "badge": "ধাপ ১",
      "title": "প্রথমে গোপন কোডটি কপি করুন",
      "description": "নিচের গোপন কোড বক্স থেকে কোডটি কপি করে রাখুন এবং কাজের লিংকে যান।",
      "color": "blue",
      "icon": "user"
    },
    {
      "badge": "ধাপ ২",
      "title": "৩ নম্বর কাজটি মনোযোগ দিয়ে করুন",
      "description": "নির্দেশনা অনুযায়ী প্রতিটি ধাপ অনুসরণ করে কাজটি সম্পূর্ণ করুন।",
      "color": "purple",
      "icon": "clipboard"
    },
    {
      "badge": "ধাপ ৩",
      "title": "স্ক্রিনশট ও তথ্য সাবমিট করুন",
      "description": "কাজ শেষ হলে স্ক্রিনশট আপলোড করে সাবমিট বাটনে ক্লিক করুন।",
      "color": "green",
      "icon": "shield"
    }
  ]'::jsonb,
  '১০০% নিশ্চিত হতে কাজের শুরু থেকে শেষ পর্যন্ত সঠিক নিয়ম অনুসরণ করুন।',
  '👇 নিচের বাটন ক্লিক করলেই ৩ নম্বর কাজের লিংকে যাবেন',
  '৩ নম্বর কাজ শুরু করুন',
  'https://example.com',
  'display',
  'TASK-BD-2026',
  'এই কাজের গোপন কোড'
)
on conflict (slug) do nothing;
