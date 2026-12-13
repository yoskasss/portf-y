import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { portfolio, SITE_URL } from "@/data/portfolio";
import { pageMeta } from "@/lib/meta";
import "./globals.css";

const title = `${portfolio.name} — ${portfolio.title}`;
const description =
  "Personal website of Enes Aksoy — developer focused on low-level programming, security, cryptography and AI.";

export const metadata: Metadata = {
  ...pageMeta(title, description, "/", "home"),
  metadataBase: new URL(SITE_URL),
  title,
  description,
  authors: [{ name: portfolio.name }],
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistMono.variable}>
      <body>{children}</body>
    </html>
  );
}
