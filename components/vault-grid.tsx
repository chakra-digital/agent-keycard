"use client";

import { useEffect, useRef } from "react";

// 4x4 Bayer matrix → ordered dither thresholds
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const C = {
  bg: [11, 11, 12],
  line: [52, 52, 58],
  cyan: [0, 229, 255],
  amber: [255, 176, 32],
  red: [255, 59, 59],
};

type Vault = { x: number; y: number; w: number; h: number; glow: number; gate: number; hit: number };
type Pt = [number, number];
type Dot = { path: Pt[]; seg: number; t: number; speed: number; kind: "agent" | "attack"; v: Vault; back: boolean };
type Ring = { x: number; y: number; r: number; life: number };

export function VaultGrid() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const runsRef = useRef<HTMLSpanElement>(null);
  const blockedRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const S = 3; // css px per dither pixel

    let W = 0, H = 0, top = 0, gap = 6;
    let img: ImageData;
    let st: Float32Array, cy: Float32Array, am: Float32Array, rd: Float32Array;
    let vaults: Vault[] = [];
    let dots: Dot[] = [];
    let rings: Ring[] = [];
    let runs = 0, blocked = 0;
    let raf = 0, lastAgent = 0, lastAttack = 0, visible = true;

    function layout() {
      const r = wrap.getBoundingClientRect();
      W = Math.max(80, Math.floor(r.width / S));
      H = Math.max(60, Math.floor(r.height / S));
      canvas.width = W;
      canvas.height = H;
      img = ctx.createImageData(W, H);
      st = new Float32Array(W * H);
      cy = new Float32Array(W * H);
      am = new Float32Array(W * H);
      rd = new Float32Array(W * H);
      const cols = W > 260 ? 6 : W > 150 ? 4 : 3;
      const rows = H > 110 ? 3 : 2;
      gap = Math.max(6, Math.floor(W / 40));
      top = Math.floor(H * 0.2);
      const bottom = H - gap;
      const vw = Math.floor((W - gap * (cols + 1)) / cols);
      const vh = Math.floor((bottom - top - gap * (rows - 1)) / rows);
      vaults = [];
      for (let ry = 0; ry < rows; ry++)
        for (let cx = 0; cx < cols; cx++)
          vaults.push({ x: gap + cx * (vw + gap), y: top + ry * (vh + gap), w: vw, h: vh, glow: 0, gate: 0, hit: 0 });
      dots = [];
      rings = [];
    }

    function add(layer: Float32Array, x: number, y: number, v: number) {
      x |= 0; y |= 0;
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const i = y * W + x;
      if (layer[i] < v) layer[i] = v;
    }
    function rect(layer: Float32Array, x: number, y: number, w: number, h: number, v: number) {
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) add(layer, xx, yy, v);
    }
    function outline(layer: Float32Array, x: number, y: number, w: number, h: number, v: number) {
      for (let xx = x; xx < x + w; xx++) { add(layer, xx, y, v); add(layer, xx, y + h - 1, v); }
      for (let yy = y; yy < y + h; yy++) { add(layer, x, yy, v); add(layer, x + w - 1, yy, v); }
    }

    function spawn(kind: "agent" | "attack") {
      const v = vaults[(Math.random() * vaults.length) | 0];
      const ax = v.x - Math.ceil(gap / 2);
      const gy = v.y + Math.floor(v.h / 2);
      const path: Pt[] =
        kind === "agent"
          ? [[ax, -2], [ax, gy], [v.x + 3, gy], [v.x + v.w / 2, gy]]
          : [[ax, -2], [ax, gy], [v.x - 1, gy]];
      dots.push({ path, seg: 0, t: 0, speed: kind === "agent" ? 1.1 + Math.random() * 0.9 : 1.6, kind, v, back: false });
    }

    function flash(v: Vault) {
      const el = document.createElement("div");
      el.className = "ak-flash";
      el.textContent = "ATTACK BLOCKED";
      el.style.left = `${Math.min(Math.max((v.x + v.w / 2) * S, 70), W * S - 70)}px`;
      el.style.top = `${v.y * S}px`;
      wrap.appendChild(el);
      setTimeout(() => el.remove(), 1500);
    }

    function step(now: number) {
      if (!reduce) {
        if (now - lastAgent > 140 && dots.length < 40) { spawn("agent"); lastAgent = now; }
        if (now - lastAttack > 3200) { spawn("attack"); lastAttack = now; }
      }

      // trails decay
      for (let i = 0; i < cy.length; i++) { cy[i] *= 0.8; rd[i] *= 0.84; am[i] *= 0.86; st[i] = 0; }

      // vaults
      for (const v of vaults) {
        outline(st, v.x, v.y, v.w, v.h, 0.95);
        rect(st, v.x + 2, v.y + 2, v.w - 4, v.h - 4, 0.1);
        // lock glyph: small square in vault center
        const lx = v.x + Math.floor(v.w / 2) - 2, ly = v.y + Math.floor(v.h / 2) - 2;
        outline(st, lx, ly, 5, 5, 0.6);
        if (v.glow > 0.02) {
          rect(cy, v.x + 2, v.y + 2, v.w - 4, v.h - 4, v.glow * 0.55);
          outline(cy, v.x, v.y, v.w, v.h, v.glow);
        }
        if (v.hit > 0.02) outline(am, v.x, v.y, v.w, v.h, v.hit);
        // keycard gate on left wall
        const gy = v.y + Math.floor(v.h / 2);
        rect(cy, v.x, gy - 2, 1, 5, 0.45 + v.gate * 0.55);
        v.glow *= 0.94; v.gate *= 0.85; v.hit *= 0.95;
      }

      // dots
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        const a = d.path[d.seg], b = d.path[d.seg + 1];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        d.t += d.speed / len;
        if (d.t >= 1) {
          d.seg++; d.t = 0;
          if (d.seg >= d.path.length - 1) {
            if (d.kind === "agent") {
              d.v.glow = Math.min(1, d.v.glow + 0.7); d.v.gate = 1; runs++;
              dots.splice(i, 1); continue;
            }
            if (!d.back) {
              // bounce off the gate
              d.back = true; d.v.hit = 1; blocked++;
              const g = d.path[d.path.length - 1];
              rings.push({ x: g[0], y: g[1], r: 1, life: 1 });
              flash(d.v);
              d.path = [...d.path].reverse(); d.seg = 0; d.t = 0; d.speed = 2.6;
              continue;
            }
            dots.splice(i, 1); continue;
          }
        }
        const p = d.path[d.seg], q = d.path[d.seg + 1];
        const x = p[0] + (q[0] - p[0]) * d.t, y = p[1] + (q[1] - p[1]) * d.t;
        const L = d.kind === "agent" ? cy : rd;
        rect(L, x - 1, y - 1, 2, 2, 1);
        if (d.kind === "attack") rect(rd, x - 2, y - 2, 4, 4, 0.55);
      }

      // shock rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        for (let k = 0; k < 40; k++) {
          const ang = (k / 40) * Math.PI * 2;
          add(am, r.x + Math.cos(ang) * r.r, r.y + Math.sin(ang) * r.r, r.life);
        }
        r.r += 0.9; r.life *= 0.9;
        if (r.life < 0.05) rings.splice(i, 1);
      }

      // top "agent bus" line
      for (let x = 0; x < W; x += 2) add(st, x, top - Math.ceil(gap / 2) - 1, 0.35);

      // dither → pixels
      const data = img.data;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = y * W + x;
          const th = BAYER[((y & 3) << 2) | (x & 3)];
          const col = rd[i] > th ? C.red : am[i] > th ? C.amber : cy[i] > th ? C.cyan : st[i] > th ? C.line : C.bg;
          const o = i * 4;
          data[o] = col[0]; data[o + 1] = col[1]; data[o + 2] = col[2]; data[o + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      if (runsRef.current) runsRef.current.textContent = runs.toLocaleString();
      if (blockedRef.current) blockedRef.current.textContent = blocked.toLocaleString();
    }

    function loop(now: number) {
      if (visible) step(now);
      raf = requestAnimationFrame(loop);
    }

    layout();
    if (reduce) {
      for (const v of vaults) v.glow = Math.random() * 0.6;
      step(0);
    } else {
      raf = requestAnimationFrame(loop);
    }
    const ro = new ResizeObserver(() => layout());
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);

  return (
    <div ref={wrapRef} className="ak-vaults" aria-label="Animation: AI agents enter their own vaults through keycard gates; attacks bounce off.">
      <canvas ref={canvasRef} />
      <div className="ak-scan" />
      <div className="ak-vault-hud ak-mono">
        <span className="hidden sm:inline">agents ▸ keycard gates ▸ vaults</span><span className="sm:hidden">live</span>
        <span>
          <span className="cyan">runs <span ref={runsRef}>0</span></span>
          &nbsp;&nbsp;
          <span className="amber">blocked <span ref={blockedRef}>0</span></span>
        </span>
      </div>
    </div>
  );
}
