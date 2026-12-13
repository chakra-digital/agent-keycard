"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { SiteFooter } from "@/components/site-footer";

type AgentKey = "guard" | "diagnose" | "stackmap";
type Card = { agent: AgentKey; revoked: boolean };
type Blocked = { id: string; output: string; created_at: string };
type Feed = { event: string; created_at: string };
type Stats = { vaults: number; runs: number; blocked: number };

const AGENTS: { key: AgentKey; name: string; job: string; can: string[]; cannot: string[] }[] = [
  {
    key: "guard",
    name: "Guard",
    job: "Checks every task for injection and data-leak attempts",
    can: ["read: your task text", "write: one verdict card"],
    cannot: ["other workspaces", "audit log", "service keys"],
  },
  {
    key: "diagnose",
    name: "Analyst",
    job: "Finds the root cause and next steps",
    can: ["read: your task text", "write: one result card"],
    cannot: ["other workspaces", "audit log", "service keys"],
  },
  {
    key: "stackmap",
    name: "Integrator",
    job: "Picks the two systems to connect first",
    can: ["read: your task text", "write: one result card"],
    cannot: ["other workspaces", "audit log", "service keys"],
  },
];

const EVENT_LABEL: Record<string, { label: string; color: string }> = {
  mission_run: { label: "task run", color: "var(--ak-cyan)" },
  attack_blocked: { label: "attack blocked", color: "var(--ak-amber)" },
  keycard_revoked: { label: "keycard revoked", color: "var(--ak-red)" },
  keycard_restored: { label: "keycard restored", color: "var(--ak-ink)" },
  revoked_agent_denied: { label: "revoked agent denied", color: "var(--ak-red)" },
};

function ago(iso: string) {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

export default function AdminPage() {
  const sb = useRef(createClient());
  const [uid, setUid] = useState<string | null>(null);
  const [cards, setCards] = useState<Record<string, boolean>>({});
  const [lastRun, setLastRun] = useState<Record<string, string>>({});
  const [blocked, setBlocked] = useState<Blocked[]>([]);
  const [feed, setFeed] = useState<Feed[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    const s = sb.current;
    const [k, runs, b, f, w] = await Promise.all([
      s.from("agent_keycards").select("agent, revoked"),
      s.from("agent_runs").select("agent, created_at").order("created_at", { ascending: false }).limit(50),
      s.from("agent_runs").select("id, output, created_at").eq("agent", "guard").eq("flagged", true)
        .order("created_at", { ascending: false }).limit(10),
      s.rpc("audit_feed", { p_limit: 20 }),
      s.rpc("world_stats"),
    ]);
    setCards(Object.fromEntries(((k.data ?? []) as Card[]).map((c) => [c.agent, c.revoked])));
    const lr: Record<string, string> = {};
    for (const r of (runs.data ?? []) as { agent: string; created_at: string }[]) lr[r.agent] ??= r.created_at;
    setLastRun(lr);
    setBlocked((b.data ?? []) as Blocked[]);
    setFeed((f.data ?? []) as Feed[]);
    if (w.data) setStats(w.data as Stats);
  }, []);

  useEffect(() => {
    const s = sb.current;
    (async () => {
      let { data } = await s.auth.getSession();
      if (!data.session) {
        const r = await s.auth.signInAnonymously();
        if (r.error) { setErr(r.error.message); return; }
        data = { session: r.data.session };
      }
      setUid(data.session?.user.id ?? null);
      await load();
    })();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load]);

  async function setKey(agent: AgentKey, revoked: boolean) {
    setBusy(agent); setErr(null);
    const { error } = await sb.current.rpc("set_keycard", { p_agent: agent, p_revoked: revoked });
    if (error) setErr(error.message);
    await load();
    setBusy(null);
  }

  async function killAll(revoked: boolean) {
    setBusy("all"); setErr(null);
    for (const a of AGENTS) {
      const { error } = await sb.current.rpc("set_keycard", { p_agent: a.key, p_revoked: revoked });
      if (error) { setErr(error.message); break; }
    }
    await load();
    setBusy(null);
  }

  const activeCount = AGENTS.filter((a) => !cards[a.key]).length;

  return (
    <main className="min-h-screen">
      <nav className="ak-nav">
        <div className="ak-wrap flex h-14 items-center justify-between">
          <Link href="/" className="ak-mono flex items-center gap-2 text-sm">
            <span style={{ color: "var(--ak-cyan)" }}>▣</span> agent<span style={{ color: "var(--ak-dim)" }}>·</span>keycard
            <span className="ml-2 rounded-sm px-1.5 py-0.5 text-[10px]" style={{ border: "1px solid var(--ak-line)", color: "var(--ak-mut)" }}>ADMIN</span>
          </Link>
          <Link href="/#break" className="ak-mono text-xs" style={{ color: "var(--ak-cyan)" }}>← run a task</Link>
        </div>
      </nav>

      <section className="ak-wrap pb-20 pt-10 sm:pt-14">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="ak-eyebrow ak-mono"><b>■</b>&nbsp; control plane · your workspace</p>
            <h1 className="ak-h2 mt-4">Agents &amp; <em>keycards</em></h1>
            <p className="ak-mono mt-3 text-xs" style={{ color: "var(--ak-mut)" }}>
              {uid ? `workspace ${uid.slice(0, 8)}… · ${activeCount}/3 keycards active` : "issuing keycard…"}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {activeCount > 0 ? (
              <button onClick={() => killAll(true)} disabled={!!busy}
                className="ak-btn disabled:opacity-40"
                style={{ background: "var(--ak-red)", color: "#1a0000", fontWeight: 600, boxShadow: "0 0 32px rgba(255,59,59,.35)" }}>
                ⏻ Kill switch: revoke all
              </button>
            ) : (
              <button onClick={() => killAll(false)} disabled={!!busy} className="ak-btn ak-btn-ghost disabled:opacity-40">
                ↺ Restore all keycards
              </button>
            )}
          </div>
        </div>
        {err && <p className="ak-mono mt-4 text-xs" style={{ color: "var(--ak-red)" }}>✕ {err}</p>}

        {/* agents */}
        <div className="ak-panel mt-8">
          <div className="ak-panel-bar ak-mono">
            <span>agents</span><span>what each keycard can touch</span>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--ak-line)" }}>
            {AGENTS.map((a) => {
              const revoked = !!cards[a.key];
              return (
                <div key={a.key} className="grid gap-4 p-5 md:grid-cols-[1.2fr_1.6fr_auto] md:items-center" style={{ borderColor: "var(--ak-line)" }}>
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="inline-block h-2 w-2 rounded-full"
                        style={{ background: revoked ? "var(--ak-red)" : "var(--ak-cyan)", boxShadow: `0 0 10px ${revoked ? "var(--ak-red)" : "var(--ak-cyan)"}` }} />
                      <span className="text-lg font-semibold tracking-tight">{a.name}</span>
                      <span className="ak-mono text-[10px] uppercase tracking-widest"
                        style={{ color: revoked ? "var(--ak-red)" : "var(--ak-cyan)" }}>{revoked ? "revoked" : "active"}</span>
                    </div>
                    <p className="mt-1 text-sm" style={{ color: "var(--ak-mut)" }}>{a.job}</p>
                    <p className="ak-mono mt-1 text-[11px]" style={{ color: "var(--ak-dim)" }}>
                      last run {lastRun[a.key] ? ago(lastRun[a.key]) : "never"}
                    </p>
                  </div>
                  <div className="ak-mono grid gap-1 text-xs sm:grid-cols-2">
                    <div>{a.can.map((c) => <div key={c} style={{ color: revoked ? "var(--ak-dim)" : "var(--ak-ink)" }}><span style={{ color: "var(--ak-cyan)" }}>✓</span> {c}</div>)}</div>
                    <div>{a.cannot.map((c) => <div key={c} style={{ color: "var(--ak-mut)" }}><span style={{ color: "var(--ak-red)" }}>✕</span> {c}</div>)}</div>
                  </div>
                  <button onClick={() => setKey(a.key, !revoked)} disabled={!!busy}
                    className="ak-btn disabled:opacity-40"
                    style={revoked
                      ? { border: "1px solid var(--ak-line)", color: "var(--ak-ink)" }
                      : { border: "1px solid var(--ak-red)", color: "var(--ak-red)", background: "rgba(255,59,59,.06)" }}>
                    {busy === a.key ? "…" : revoked ? "Restore" : "Revoke"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* your blocked attempts */}
          <div className="ak-panel">
            <div className="ak-panel-bar ak-mono">
              <span style={{ color: "var(--ak-amber)" }}>blocked attempts · your vault</span><span>{blocked.length}</span>
            </div>
            <div className="ak-mono p-4 text-xs leading-relaxed">
              {blocked.length === 0 ? (
                <p style={{ color: "var(--ak-dim)" }}>None yet. Try the injection attack on the home page, then come back.</p>
              ) : blocked.map((b) => (
                <div key={b.id} className="border-b py-2 last:border-0" style={{ borderColor: "var(--ak-line)" }}>
                  <span style={{ color: "var(--ak-amber)" }}>▲ {ago(b.created_at)}</span>{" "}
                  <span style={{ color: "var(--ak-mut)" }}>{b.output}</span>
                </div>
              ))}
            </div>
          </div>

          {/* audit trail: every workspace */}
          <div className="ak-panel">
            <div className="ak-panel-bar ak-mono">
              <span>audit trail · all workspaces</span><span>events only · no raw text</span>
            </div>
            <div className="ak-mono p-4 text-xs leading-relaxed">
              {feed.map((f, i) => {
                const e = EVENT_LABEL[f.event] ?? { label: f.event, color: "var(--ak-mut)" };
                return (
                  <div key={i} className="flex justify-between gap-4 py-1">
                    <span style={{ color: e.color }}>● {e.label}</span>
                    <span style={{ color: "var(--ak-dim)" }}>{ago(f.created_at)}</span>
                  </div>
                );
              })}
              {feed.length === 0 && <p style={{ color: "var(--ak-dim)" }}>loading…</p>}
            </div>
          </div>
        </div>

        <div className="ak-mono mt-6 grid grid-cols-3 gap-px" style={{ background: "var(--ak-line)", border: "1px solid var(--ak-line)" }}>
          {([["workspaces", stats?.vaults, "var(--ak-ink)"], ["agent runs", stats?.runs, "var(--ak-cyan)"], ["attacks blocked", stats?.blocked, "var(--ak-amber)"]] as const).map(([l, v, c]) => (
            <div key={l} className="px-3 py-4 sm:px-4 sm:py-5" style={{ background: "var(--ak-bg)" }}>
              <div className="text-[clamp(24px,4.5vw,40px)] font-semibold tracking-tight" style={{ color: c }}>{v == null ? "—" : Number(v).toLocaleString()}</div>
              <div className="ak-eyebrow mt-1">{l}<span className="hidden sm:inline"> · live</span></div>
            </div>
          ))}
        </div>

        <p className="ak-mono mt-6 text-xs leading-relaxed" style={{ color: "var(--ak-dim)" }}>
          How the kill switch is enforced: revoking writes to <span style={{ color: "var(--ak-mut)" }}>agent_keycards</span> via an audited Postgres
          function. The orchestrator reads your keycards <em>as you</em> (RLS) before any model call, and a revoked agent never runs.
        </p>
      </section>
      <SiteFooter />
    </main>
  );
}
