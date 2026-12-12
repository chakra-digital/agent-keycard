import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const defaultUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Agent Keycard: scoped keys, an audit trail and a kill switch for every AI agent",
  description:
    "Every company is about to hand AI agents the master key. Agent Keycard gives each agent a keycard instead: even if someone tricks the AI, the database won't hand over anyone else's data.",
  openGraph: {
    title: "Agent Keycard",
    description: "Scoped keys, an audit trail and a kill switch for every AI agent. Try to break it.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Agent Keycard",
    description: "Scoped keys, an audit trail and a kill switch for every AI agent. Try to break it.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  colorScheme: "dark",
};

const sans = Geist({ variable: "--font-sans", subsets: ["latin"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], display: "swap" });
const serif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`dark ${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body className="ak-body antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
