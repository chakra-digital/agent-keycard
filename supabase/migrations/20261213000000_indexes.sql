-- rate-limit and admin queries: (user, agent, time)
create index if not exists agent_runs_user_agent_time_idx on public.agent_runs (user_id, agent, created_at desc);
