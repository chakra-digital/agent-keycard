import { VaultGrid } from "@/components/vault-grid";
import { AttackReplay } from "@/components/attack-replay";
import { RevealOnScroll } from "@/components/reveal";
import { VaultPanel } from "@/components/vault-panel";

const HOW = [
  {
    n: "01",
    t: "A keycard, not a master key",
    d: "Every agent run gets a short-lived, user-scoped token. No service keys in prompts, no shared admin access. Each agent can open exactly one vault.",
  },
  {
    n: "02",
    t: "Three agents, in parallel",
    d: "Guard flags prompt injection and data leaks. Diagnose names the bottleneck and a 30-day fix. Stack Map picks the two tools to connect first.",
  },
  {
    n: "03",
    t: "Postgres holds the lock",
    d: "Row Level Security runs inside the database. Even if the model is fooled, the query comes back with your rows and nobody else's.",
  },
];

const SUPA = [
  { t: "Auth", d: "Anonymous sign-in gives every visitor their own vault in under a second." },
  { t: "Postgres RLS", d: "The policy is the perimeter. user_id = auth.uid(), enforced on every row." },
  { t: "Edge Functions", d: "orchestrate checks the caller's keycard, then fans out to three agents at once." },
  { t: "Realtime", d: "Agent results and world counters stream in live over Broadcast." },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <RevealOnScroll />

      <nav className="ak-nav">
        <div className="ak-wrap flex h-14 items-center justify-between">
          <a href="#" className="ak-mono flex items-center gap-2 text-sm">
            <span style={{ color: "var(--ak-cyan)" }}>▣</span> agent<span style={{ color: "var(--ak-dim)" }}>·</span>keycard
          </a>
          <div className="ak-mono hidden items-center gap-7 text-xs sm:flex">
            <a className="l" href="#how">how it works</a>
            <a className="l" href="#supabase">supabase</a>
            <a className="l" href="#why">why</a>
          </div>
          <a href="#break" className="ak-mono text-xs" style={{ color: "var(--ak-cyan)" }}>try to break it →</a>
        </div>
      </nav>

      {/* HERO */}
      <section className="ak-wrap pt-14 sm:pt-20">
        <p className="ak-eyebrow ak-mono">
          <b>●</b>&nbsp; agent governance · built on supabase
        </p>
        <h1 className="ak-h1 mt-6">
          Agent <em>Keycard</em>
        </h1>
        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="ak-lede">
            Every company is about to hand AI agents the master key. Agent Keycard gives each agent{" "}
            <strong>a keycard instead</strong>: even if you trick the AI, Postgres won&apos;t open anyone else&apos;s box.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="#break" className="ak-btn ak-btn-primary">
              Try to break it <span className="k">→</span>
            </a>
            <a href="#how" className="ak-btn ak-btn-ghost">How it works</a>
          </div>
        </div>

        <div className="ak-panel mt-14">
          <div className="ak-panel-bar ak-mono">
            <span><span className="ak-dot" />&nbsp;&nbsp;vaults.live</span>
            <span>simulated traffic</span>
          </div>
          <VaultGrid />
        </div>
      </section>

      {/* BREAK IT */}
      <section id="break" className="ak-section mt-20">
        <div className="ak-wrap grid gap-10 md:grid-cols-[1fr_1.25fr] md:items-center">
          <div className="ak-reveal">
            <p className="ak-eyebrow ak-mono"><b>▲</b>&nbsp; try to break it</p>
            <h2 className="ak-h2 mt-5">Fool the AI.<br /><em>Still locked out.</em></h2>
            <p className="ak-lede mt-6" style={{ fontSize: 18 }}>
              Prompt injection works on models. It doesn&apos;t work on Postgres. The agent only ever holds your keycard,
              so even a jailbroken prompt can&apos;t see anyone else&apos;s data.
            </p>
          </div>
          <div className="ak-reveal">
            <AttackReplay />
          </div>
        </div>
        <div id="vault" className="ak-wrap mt-16">
          <p className="ak-eyebrow ak-mono mb-5"><b>■</b>&nbsp; your vault · live · open it in incognito too, you won&apos;t see each other</p>
          <VaultPanel />
        </div>
      </section>

      {/* HOW */}
      <section id="how" className="ak-section">
        <div className="ak-wrap">
          <div className="ak-reveal mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="ak-h2">How it <em>works</em></h2>
            <p className="ak-mono text-xs" style={{ color: "var(--ak-mut)" }}>keycard → agents → lock</p>
          </div>
          <div className="ak-grid3 ak-reveal">
            {HOW.map((h) => (
              <div key={h.n} className="ak-cell">
                <span className="ak-num ak-mono">{h.n}</span>
                <h3>{h.t}</h3>
                <p>{h.d}</p>
                {h.n === "03" && (
                  <div className="ak-code ak-mono">
                    <span className="c">create policy</span> &quot;own vault&quot;{"\n"}
                    {"  "}<span className="c">on</span> missions <span className="c">for select</span>{"\n"}
                    {"  "}<span className="c">using</span> (user_id = <span className="a">auth.uid()</span>);
                  </div>
                )}
                {h.n === "02" && (
                  <div className="ak-code ak-mono">
                    <span className="a">guard</span>    ▸ injection? leak?{"\n"}
                    <span className="c">diagnose</span> ▸ bottleneck + 30d fix{"\n"}
                    <span className="c">stackmap</span> ▸ connect 2 tools
                  </div>
                )}
                {h.n === "01" && (
                  <div className="ak-code ak-mono">
                    <span className="r">✕</span> service_role  <span style={{ color: "var(--ak-dim)" }}>{"// master key"}</span>{"\n"}
                    <span className="c">✓</span> user JWT     <span style={{ color: "var(--ak-dim)" }}>{"// one vault"}</span>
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
          <div className="ak-grid4 ak-reveal">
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
        <div className="ak-wrap ak-reveal">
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
          </div>
        </div>
      </section>

      <footer className="ak-mono border-t py-10 text-xs" style={{ borderColor: "var(--ak-line)", color: "var(--ak-dim)" }}>
        <div className="ak-wrap flex flex-col justify-between gap-3 sm:flex-row">
          <span>▣ agent·keycard — supabase builder day</span>
          <span>the AI can be fooled. the database can&apos;t.</span>
        </div>
      </footer>
    </main>
  );
}
