import { SITE_URL, isRealUrl } from "@/data/portfolio";
import { allNews, timeOf } from "@/lib/news";

export const dynamic = "force-static"; // rebuilt on every deploy

// News text is untrusted: drop characters XML forbids, then escape.
const xml = (s: string) =>
  s
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function GET() {
  const items = [...allNews()]
    .sort((a, b) => b.added.localeCompare(a.added) || timeOf(b) - timeOf(a))
    .slice(0, 100);

  const body = items
    .map((i) => {
      const tags = [i.kev && "Actively exploited", i.severity, i.source].filter(Boolean) as string[];
      return `<item><title>${xml(i.title)}</title><link>${xml(isRealUrl(i.url) ? i.url : SITE_URL)}</link><guid isPermaLink="false">${xml(i.key)}</guid><pubDate>${new Date(i.added).toUTCString()}</pubDate>${tags.map((t) => `<category>${xml(t)}</category>`).join("")}<description>${xml(i.summary)}</description></item>`;
    })
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>yoskass.dev — Security News</title>
<link>${SITE_URL}/news</link>
<description>Vulnerabilities and security advisories, collected automatically.</description>
<language>en</language>
${body}
</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
