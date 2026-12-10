-- ONE-TIME cleanup for the mobile app Supabase project (sayitwellapp).
-- Do NOT run this on sayitwell-admin — that project keeps admin_profiles.
-- Already applied to wfomwyssaloclmlqdeee on 2026-12-09.

drop trigger if exists profiles_auto_tag_test_account on public.profiles;

drop table if exists public.admin_activity_logs cascade;
drop table if exists public.admin_ai_usage_logs cascade;
drop table if exists public.admin_data_requests cascade;
drop table if exists public.admin_email_alerts cascade;
drop table if exists public.admin_fairness_reviews cascade;
drop table if exists public.admin_login_logs cascade;
drop table if exists public.admin_subscription_events cascade;
drop table if exists public.admin_support_meta cascade;
drop table if exists public.admin_system_settings cascade;
drop table if exists public.admin_test_accounts cascade;
drop table if exists public.admin_profiles cascade;
drop table if exists public.content_notifications cascade;
drop table if exists public.content_onboarding_copy cascade;
drop table if exists public.content_prompts cascade;

drop function if exists public.admin_auto_tag_test_account();
drop function if exists public.admin_purge_old_activity_logs();
drop function if exists public.is_test_member(uuid);
drop function if exists public.admin_role();
drop function if exists public.is_admin();

drop type if exists public.admin_dsr_type cascade;
drop type if exists public.admin_dsr_status cascade;
drop type if exists public.admin_support_status cascade;
drop type if exists public.admin_fairness_verdict cascade;
drop type if exists public.admin_role cascade;
