import type { Metadata } from "next";
import Link from "next/link";
import NewsFilter from "@/components/NewsFilter";
import { NewsList } from "@/components/NewsList";
import { NewsPage } from "@/components/NewsPage";
import { portfolio } from "@/data/portfolio";
import { formatDate, latestNews, newsDays } from "@/lib/news";

export const metadata: Metadata = {
  title: `Security News — ${portfolio.handle}`,
  description: "Latest vulnerabilities and security advisories, collected automatically.",
  alternates: { canonical: "/news" },
};

const LIMIT = 100; // everything else stays in the archive

export default function News() {
  const items = latestNews(LIMIT);
  const sources = [...new Set(items.map((i) => i.source))].sort();
  const lead = items.length
    ? `latest ${items.length} · updated ${formatDate(items[0].added.slice(0, 10))}, ${items[0].added.slice(11, 16)} (TRT)`
    : "Waiting for the first scan.";

  return (
    <NewsPage path="news" title="Security News" lead={lead}>
      {newsDays().length > 0 && (
        <>
          <NewsFilter sources={sources} />
          <NewsList items={items} />
          <Link href="/news/archive" className="mt-8 inline-block text-xs text-muted underline decoration-border-hover underline-offset-4 transition-colors hover:text-fg">
            archive →
          </Link>
        </>
      )}
    </NewsPage>
  );
}
