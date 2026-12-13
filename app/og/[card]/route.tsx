// Social share images, generated at build time.
import { ImageResponse } from "next/og";

const CARDS: Record<string, { path: string; title: string; text: string }> = {
  home: { path: "~/yoskAss", title: "ENES AKSOY", text: "Developer · low-level, security & AI" },
  news: { path: "~/yoskAss/news", title: "Security News", text: "Vulnerabilities and advisories, updated automatically" },
};

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(CARDS).map((card) => ({ card }));

export async function GET(_: Request, { params }: { params: Promise<{ card: string }> }) {
  const { card } = await params;
  const c = CARDS[card] ?? CARDS.home;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0a0a0a", color: "#ededed", padding: 80 }}>
        <div style={{ display: "flex", fontSize: 32, color: "#7cffb2" }}>{c.path}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 108, letterSpacing: -3 }}>{c.title}</div>
          <div style={{ display: "flex", fontSize: 36, color: "#8a8a8a", marginTop: 20 }}>{c.text}</div>
        </div>
        <div style={{ display: "flex", borderTop: "2px solid #232323", paddingTop: 32, fontSize: 32 }}>yoskass.dev</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
