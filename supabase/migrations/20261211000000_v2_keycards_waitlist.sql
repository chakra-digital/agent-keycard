-- v2 (additive only; v1 behaviour unchanged)

-- Per-user keycards: one row per agent the user has touched. No row = active.
create table if not exists public.agent_keycards (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  agent text not null check (agent in ('guard','diagnose','stackmap')),
  revoked boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, agent)
);
alter table public.agent_keycards enable row level security;
create policy "own keycards: read" on public.agent_keycards
  for select to authenticated using (user_id = (select auth.uid()));
grant select on public.agent_keycards to authenticated;
grant all on public.agent_keycards to service_role;

-- Revoke / restore goes through one function so every change is audited.
create or replace function public.set_keycard(p_agent text, p_revoked boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'no keycard'; end if;
  if p_agent not in ('guard','diagnose','stackmap') then raise exception 'unknown agent'; end if;
  insert into agent_keycards (user_id, agent, revoked, updated_at)
  values (auth.uid(), p_agent, p_revoked, now())
  on conflict (user_id, agent) do update set revoked = excluded.revoked, updated_at = now();
  insert into audit_log (event) values (case when p_revoked then 'keycard_revoked' else 'keycard_restored' end);
end $$;
revoke all on function public.set_keycard(text, boolean) from public;
grant execute on function public.set_keycard(text, boolean) to authenticated;

-- Global audit trail: event names and times only. No text, no ids.
create or replace function public.audit_feed(p_limit int default 25)
returns table (event text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select event, created_at from audit_log order by created_at desc limit least(greatest(p_limit, 1), 100);
$$;
revoke all on function public.audit_feed(int) from public;
grant execute on function public.audit_feed(int) to anon, authenticated;

-- Early-access waitlist: write-only from the browser.
create table if not exists public.waitlist (
  id bigint generated always as identity primary key,
  email text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  source text default 'landing',
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
create policy "anyone can join" on public.waitlist for insert to anon, authenticated with check (true);
grant insert on public.waitlist to anon, authenticated;
grant all on public.waitlist to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
