"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { SocialIcons } from "@/components/social-icons";

export const SOCIALS = [
  { label: "X", href: "https://x.com/techlifejosh" },
  { label: "Instagram", href: "https://www.instagram.com/techlifewithjosh" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/joshua-lewis-551371a4/" },
];

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const hp = (e.currentTarget as HTMLFormElement).elements.namedItem("company") as HTMLInputElement | null;
    if (hp?.value) { setState("done"); setMsg("You're on the list."); return; } // bot
    const v = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { setState("error"); setMsg("That email doesn't look right."); return; }
    setState("busy");
    const { error } = await createClient().from("waitlist").insert({ email: v, source: "landing" });
    if (error && error.code !== "23505") { setState("error"); setMsg("Couldn't save that. Try again?"); return; }
    setState("done");
    setMsg(error ? "You're already on the list." : "You're on the list. We'll be in touch.");
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <input
        type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com" aria-label="Work email" disabled={state === "done"}
        className="ak-mono h-12 w-full min-w-0 rounded-sm px-4 text-sm outline-none sm:flex-1"
        style={{ background: "#08080a", border: "1px solid var(--ak-line)", color: "var(--ak-ink)" }}
      />
      <button type="submit" disabled={state === "busy" || state === "done"} className="ak-btn ak-btn-primary justify-center disabled:opacity-60">
        {state === "busy" ? "saving…" : state === "done" ? "✓ joined" : "Get updates"}
      </button>
      {msg && (
        <p className="ak-mono text-xs sm:absolute sm:mt-14" role="status"
          style={{ color: state === "error" ? "var(--ak-red)" : "var(--ak-cyan)" }}>{msg}</p>
      )}
    </form>
  );
}

export function SiteFooter() {
  return (
    <>
      <section id="early" className="ak-section">
        <div className="ak-wrap grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <p className="ak-eyebrow ak-mono"><b>◆</b>&nbsp; newsletter · early access</p>
            <h2 className="ak-h2 mt-4">Get updates as <em>Agent Keycard</em> ships.</h2>
            <p className="ak-lede mt-5" style={{ fontSize: 18 }}>
              For teams rolling out AI agents across their tools. Early access, build notes and launch news. No spam.
            </p>
          </div>
          <div className="relative"><WaitlistForm /></div>
        </div>
      </section>
      <footer className="ak-mono border-t py-10 text-xs" style={{ borderColor: "var(--ak-line)", color: "var(--ak-mut)" }}>
        <div className="ak-wrap flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <span style={{ color: "var(--ak-ink)" }}>▣ Built by Josh · Tech Life with Josh</span>
            <span style={{ color: "var(--ak-dim)" }}>The AI can be fooled. The database can&apos;t.</span>
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <SocialIcons size={16} />
            <div className="flex flex-wrap gap-4 text-[11px]" style={{ color: "var(--ak-dim)" }}>
              <a href="https://github.com/chakra-digital/agent-keycard" target="_blank" rel="noreferrer" className="transition hover:text-[var(--ak-cyan)]">GitHub ↗</a>
              <a href="https://github.com/chakra-digital/agent-keycard/tree/builderday-submission" target="_blank" rel="noreferrer" className="transition hover:text-[var(--ak-cyan)]">🥈 Supabase Builder Day · original submission ↗</a>
              <a href="https://webdev.teknium.io" target="_blank" rel="noreferrer" className="transition hover:text-[var(--ak-cyan)]">design language: Uncommon Web ↗</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
