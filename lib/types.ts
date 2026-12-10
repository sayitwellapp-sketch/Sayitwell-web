export type AdminRole = "owner" | "admin" | "support" | "viewer";

export type AdminProfile = {
  user_id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  mfa_required: boolean;
  two_factor_enabled: boolean;
  last_seen_at: string | null;
  deactivated_at: string | null;
  created_at: string;
  updated_at: string;
};

export type MemberPlan = "yearly" | "monthly" | "trial" | "lapsed";
export type StoreSource = "apple" | "google" | "web";
export type DsrStatus = "new" | "open" | "done";
export type SupportStatus = "new" | "open" | "done";

export type MemberRow = {
  id: string;
  external_id: string | null;
  full_name: string;
  email: string;
  plan: MemberPlan;
  store: StoreSource | null;
  main_goal: string | null;
  takes: number;
  streak: number;
  score: number | null;
  last_active: string | null;
  joined_at: string | null;
  is_test: boolean;
  created_at: string;
};

export type DataRequestRow = {
  id: string;
  request_type: string;
  member_name: string;
  received_on: string;
  due_by: string;
  status_label: string;
  status: DsrStatus;
  created_at: string;
};

export type TestAccountRow = {
  id: string;
  full_name: string;
  email: string;
  reason: string;
  created_at: string;
};

export type PromptRow = {
  id: string;
  question: string;
  category: string;
  level: number;
  seconds: number;
  is_live: boolean;
  uses: number;
  opener: string | null;
  hints: string[];
  model_answer: string | null;
  updated_at: string;
};

export type DailyMetric = {
  day: string;
  paying_members: number;
  takes: number;
  avg_score: number;
  cost_stt: number;
  cost_ai: number;
  cost_tts: number;
  new_monthly: number;
  new_yearly: number;
};

export type OverviewStatsRow = {
  id: number;
  active_members: number;
  monthly_members: number;
  yearly_members: number;
  trial_members: number;
  new_week: number;
  conversion_pct: number;
  cancel_week: number;
  store_apple: number;
  store_google: number;
  store_web: number;
  updated_at: string;
};

export type ApiErrorBody = {
  error: string;
  code?: string;
  details?: unknown;
};

export type ApiOk<T> = {
  data: T;
};

export type Paginated<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};
