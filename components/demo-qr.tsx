"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

// Big, always-visible QR for live demos (laptop / projector → audience phones).
export function DemoQR() {
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(window.location.origin), []);
  if (!url) return <div className="ak-qr-card" aria-hidden style={{ minHeight: 210 }} />;
  return (
    <div className="ak-qr-card">
      <div className="rounded-sm bg-white p-2.5">
        <QRCodeSVG value={url} size={148} level="M" />
      </div>
      <div className="ak-mono mt-3 text-[11px] leading-relaxed" style={{ color: "var(--ak-mut)" }}>
        <span style={{ color: "var(--ak-cyan)" }}>scan to try it</span> · get your own workspace
        <br />
        {url.replace(/^https?:\/\//, "")}
      </div>
    </div>
  );
}
