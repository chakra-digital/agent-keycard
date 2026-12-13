import { VaultGrid } from "@/components/vault-grid";
import { AttackReplay } from "@/components/attack-replay";
import { VaultPanel } from "@/components/vault-panel";
import { SiteFooter } from "@/components/site-footer";
import { DemoQR } from "@/components/demo-qr";
import { SocialIcons } from "@/components/social-icons";

const HOW = [
  {
    n: "01",
    t: "A keycard, not a master key",
    d: "Every agent run gets a short-lived, user-scoped token. No service keys in prompts, no shared admin access. Each agent can reach exactly one workspace.",
  },
  {
    n: "02",
    t: "Three agents, in parallel",
    d: "Guard checks every task for injection and data-leak attempts. The Analyst finds the root cause and next steps. The Integrator picks the two systems to connect first.",
  },
  {
    n: "03",
    t: "The database holds the lock",
    d: "Row Level Security runs inside the database. Even if the model is fooled, the query comes back with your rows and nobody else's.",
  },
];

const SUPA = [
  { t: "Auth", d: "Anonymous sign-in gives every visitor their own workspace in under a second." },
  { t: "Postgres RLS", d: "The policy is the perimeter. user_id = auth.uid(), enforced on every row." },
  { t: "Edge Functions", d: "The orchestrator checks the caller's keycard and revocations, then runs three agents at once." },
  { t: "Realtime", d: "Agent results and world counters stream in live over Broadcast." },
];

export default function Home() {
  return (
    <main className="min-h-screen">

      <nav className="ak-nav">
        <div className="ak-wrap flex h-14 items-center justify-between">
          <a href="#" className="ak-mono flex items-center gap-2 text-sm">
            <span style={{ color: "var(--ak-cyan)" }}>▣</span> agent<span style={{ color: "var(--ak-dim)" }}>·</span>keycard
          </a>
          <div className="ak-mono hidden items-center gap-7 text-xs md:flex">
            <a className="l" href="#break">try it</a>
            <a className="l" href="#how">how it works</a>
            <a className="l" href="/admin">admin</a>
          </div>
          <div className="flex items-center gap-5">
            <a href="#early" className="ak-mono rounded-sm px-3 py-1.5 text-xs" style={{ color: "#001417", background: "var(--ak-cyan)", fontWeight: 600 }}>
              get updates
            </a>
            <div className="hidden sm:block"><SocialIcons /></div>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="ak-wrap pt-12 sm:pt-20">
        <p className="ak-eyebrow ak-mono">
          <b>▣</b>&nbsp; agent keycard · agent governance on supabase
        </p>
        <div className="mt-6 flex items-end justify-between gap-10">
          <h1 className="ak-h1 ak-h1-product">
            Scoped keys, an audit trail and a <em>kill switch</em> for every AI agent.
          </h1>
          <div className="hidden shrink-0 lg:block"><DemoQR /></div>
        </div>
        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="ak-lede">
            Every company is about to hand AI agents the master key. Agent Keycard gives each agent{" "}
            <strong>a keycard instead</strong>: even if someone tricks the AI, the database won&apos;t hand over anyone else&apos;s data.
          </p>
          <div className="ak-cta flex flex-wrap gap-3">
            <a href="#break" className="ak-btn ak-btn-primary">
              Try to break it <span className="k">→</span>
            </a>
            <a href="/admin" className="ak-btn ak-btn-ghost">Open admin</a>
          </div>
        </div>
      </section>

      {/* BREAK IT — the proof */}
      <section id="break" className="ak-section mt-14 sm:mt-20">
        <div className="ak-wrap">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="ak-eyebrow ak-mono"><b>▲</b>&nbsp; try to break it</p>
              <h2 className="ak-h2 mt-4">Try to misuse the agents. <em>Your data stays put.</em></h2>
            </div>
            <p className="ak-mono max-w-sm text-xs leading-relaxed" style={{ color: "var(--ak-mut)" }}>
              Run a real task, or try the injection attack. Then open this page in a private window: two workspaces, zero overlap.
            </p>
          </div>
          {process.env.NEXT_PUBLIC_SUPABASE_URL ? <VaultPanel /> : <AttackReplay />}
        </div>
      </section>

      {/* WORLD VIEW */}
      <section className="ak-section">
        <div className="ak-wrap grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:items-center">
          <div>
            <p className="ak-eyebrow ak-mono"><b>●</b>&nbsp; what it looks like at scale</p>
            <h2 className="ak-h2 mt-4">Every agent gets <em>one door.</em></h2>
            <p className="ak-lede mt-5" style={{ fontSize: 18 }}>
              Agents pass through a keycard gate into exactly one workspace. Attacks bounce off the gate, and every
              attempt lands in the audit trail.
            </p>
            <div className="mt-6"><AttackReplay /></div>
          </div>
          <div className="ak-panel">
            <div className="ak-panel-bar ak-mono">
              <span><span className="ak-dot" />&nbsp;&nbsp;vaults.live</span>
              <span>simulated traffic</span>
            </div>
            <VaultGrid />
          </div>
        </div>
      </section>

      {/* HOW */}
      <section id="how" className="ak-section">
        <div className="ak-wrap">
          <div className="ak-reveal mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="ak-h2">How it <em>works</em></h2>
            <p className="ak-mono text-xs" style={{ color: "var(--ak-mut)" }}>keycard → agents → lock</p>
          </div>
          <div className="ak-grid3">
            {HOW.map((h) => (
              <div key={h.n} className="ak-cell">
                <span className="ak-num ak-mono">{h.n}</span>
                <h3>{h.t}</h3>
                <p>{h.d}</p>
                {h.n === "03" && (
                  <div className="ak-code ak-mono">
                    <span className="c">create policy</span> &quot;own workspace&quot;{"\n"}
                    {"  "}<span className="c">on</span> missions <span className="c">for select</span>{"\n"}
                    {"  "}<span className="c">using</span> (user_id = <span className="a">auth.uid()</span>);
                  </div>
                )}
                {h.n === "02" && (
                  <div className="ak-code ak-mono">
                    <span className="a">guard</span>      ▸ injection? leak?{"\n"}
                    <span className="c">analyst</span>    ▸ root cause + next steps{"\n"}
                    <span className="c">integrator</span> ▸ connect 2 systems
                  </div>
                )}
                {h.n === "01" && (
                  <div className="ak-code ak-mono">
                    <span className="r">✕</span> service_role  <span style={{ color: "var(--ak-dim)" }}>{"// master key"}</span>{"\n"}
                    <span className="c">✓</span> user JWT     <span style={{ color: "var(--ak-dim)" }}>{"// one workspace"}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SUPABASE */}
      <section id="supabase" className="ak-section">
        <div className="ak-wrap">
          <div className="ak-reveal mb-12">
            <p className="ak-eyebrow ak-mono"><b>◆</b>&nbsp; the stack</p>
            <h2 className="ak-h2 mt-5">Built on <em>Supabase</em></h2>
          </div>
          <div className="ak-grid4">
            {SUPA.map((s, i) => (
              <div key={s.t} className="ak-cell">
                <span className="ak-num ak-mono">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY */}
      <section id="why" className="ak-section">
        <div className="ak-wrap">
          <p className="ak-eyebrow ak-mono"><b>●</b>&nbsp; why it matters</p>
          <h2 className="ak-h2 mt-5" style={{ maxWidth: "18ch" }}>
            Agents are getting access to everything. <em>Governance can&apos;t live in the prompt.</em>
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {[
              ["Least privilege by default", "Every agent, every run, scoped to one user's data. Nothing more."],
              ["Audit without exposure", "Every run and every blocked attack is logged, with no raw text stored."],
              ["Ship it this quarter", "It's plain Postgres policies plus one edge function. Your team already knows the stack."],
            ].map(([t, d]) => (
              <div key={t} style={{ borderTop: "1px solid var(--ak-line)", paddingTop: 18 }}>
                <h3 className="text-lg font-semibold tracking-tight">{t}</h3>
                <p className="mt-2" style={{ color: "var(--ak-mut)", lineHeight: 1.55 }}>{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-14">
            <a href="#break" className="ak-btn ak-btn-primary">Try to break it <span className="k">→</span></a>
            <a href="/admin" className="ak-btn ak-btn-ghost ml-3">Open admin</a>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
