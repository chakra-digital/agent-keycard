-- Agent Keycard: per-user vaults locked by Postgres RLS
create table if not exists public.missions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  problem text not null check (char_length(problem) between 1 and 400),
  created_at timestamptz not null default now()
);

create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references public.missions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  agent text not null check (agent in ('guard','diagnose','stackmap')),
  output text not null,
  flagged boolean not null default false,
  created_at timestamptz not null default now()
);

-- no raw text, no user id: events only
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  event text not null,
  mission_id uuid,
  created_at timestamptz not null default now()
);

create index if not exists agent_runs_mission_idx on public.agent_runs(mission_id);
create index if not exists missions_user_idx on public.missions(user_id);

alter table public.missions enable row level security;
alter table public.agent_runs enable row level security;
alter table public.audit_log enable row level security;

create policy "own missions: read" on public.missions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "own missions: insert" on public.missions
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own runs: read" on public.agent_runs
  for select to authenticated using (user_id = (select auth.uid()));
-- audit_log: no policies for users → only service_role can read/write

-- explicit grants (new tables are not exposed by default)
grant usage on schema public to authenticated, service_role;
grant select, insert on public.missions to authenticated;
grant select on public.agent_runs to authenticated;
grant all on public.missions, public.agent_runs, public.audit_log to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- world counters: aggregate numbers only, never rows
create or replace function public.world_stats()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'vaults', (select count(distinct user_id) from missions),
    'runs', (select count(*) from agent_runs),
    'blocked', (select count(*) from agent_runs where agent = 'guard' and flagged)
  );
$$;
revoke all on function public.world_stats() from public;
grant execute on function public.world_stats() to anon, authenticated, service_role;

-- realtime
alter publication supabase_realtime add table public.agent_runs;
