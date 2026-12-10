begin;

create table if not exists public.prompts (
  id text primary key,
  question text not null,
  category text not null,
  level smallint not null check (level between 1 and 5),
  seconds integer not null check (seconds > 0),
  is_live boolean not null default true,
  opener text,
  hints text[] not null check (cardinality(hints) = 4),
  model_answer text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists prompts_live_category_idx
  on public.prompts (category, id)
  where is_live;

alter table public.prompts enable row level security;

drop policy if exists prompts_select_live on public.prompts;
create policy prompts_select_live
  on public.prompts
  for select
  to authenticated
  using (is_live);

create or replace view public.prompt_usage_counts
with (security_invoker = true)
as
select prompt_id, count(*)::integer as uses
from public.takes
where is_own_prompt = false
group by prompt_id;

grant select on public.prompts to authenticated, service_role;
grant all on public.prompts to service_role;
grant select on public.prompt_usage_counts to authenticated, service_role;

commit;
