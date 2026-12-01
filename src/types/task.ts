export type StepColor = "blue" | "purple" | "green" | "amber" | "pink";
export type StepIcon = "user" | "clipboard" | "shield" | "link" | "sparkles" | "check";
export type SecretCodeMode = "none" | "display" | "verify" | "collect";
export type SubmissionStatus = "pending" | "approved" | "rejected";

export interface TaskStep {
  badge: string;
  title: string;
  description: string;
  color: StepColor;
  icon: StepIcon;
}

export interface TaskPage {
  id: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
  badge_text: string;
  title: string;
  highlight_word: string;
  subtitle: string;
  instructions_title: string;
  steps: TaskStep[];
  warning_text: string;
  helper_text: string;
  cta_text: string;
  job_url: string;
  secret_code_mode: SecretCodeMode;
  secret_code: string;
  secret_code_label: string;
  submit_title: string;
  worker_field_enabled: boolean;
  worker_field_required: boolean;
  worker_field_label: string;
  worker_field_placeholder: string;
  screenshot_required: boolean;
  screenshot_label: string;
  screenshot_hint: string;
  submit_button_text: string;
  congrats_title: string;
  congrats_subtitle: string;
  congrats_message: string;
  created_at: string;
  updated_at: string;
}

/** Public-safe representation that omits `secret_code` when mode is `verify`. */
export interface PublicTaskPage extends Omit<TaskPage, "secret_code"> {
  secret_code: string | null;
}

export interface TaskSubmission {
  id: string;
  task_id: string;
  task_slug: string;
  worker_info: string;
  secret_code_entered: string;
  screenshot_url: string;
  screenshot_path: string;
  status: SubmissionStatus;
  created_at: string;
}

export interface SiteSettings {
  id: number;
  site_name: string;
  home_badge: string;
  home_title: string;
  home_highlight: string;
  home_subtitle: string;
  home_mode: "hub" | "redirect";
  redirect_slug: string;
  updated_at: string;
}
