import type { Metadata } from "next";
import Link from "next/link";
import NewsFilter from "@/components/NewsFilter";
import { NewsList } from "@/components/NewsList";
import { NewsPage } from "@/components/NewsPage";
import { portfolio } from "@/data/portfolio";
import { pageMeta } from "@/lib/meta";
import { allNews, latestNews, newsSources } from "@/lib/news";
import { formatDate } from "@/lib/news-shared";

export const metadata: Metadata = pageMeta(
  `Security News — ${portfolio.handle}`,
  "Latest vulnerabilities and security advisories, collected automatically.",
  "/news",
);

const LIMIT = 100; // everything else stays in the archive

export default function News() {
  const items = latestNews(LIMIT);
  const updated = allNews().reduce((max, i) => (i.added > max ? i.added : max), "");
  const lead = items.length
    ? `latest ${items.length} · updated ${formatDate(updated.slice(0, 10))}, ${updated.slice(11, 16)} (TRT)`
    : "Waiting for the first scan.";

  return (
    <NewsPage path="news" title="Security News" lead={lead}>
      {items.length > 0 && (
        <>
          <NewsFilter sources={newsSources()}>
            <NewsList items={items} />
          </NewsFilter>
          <Link href="/news/archive" className="mt-8 inline-block text-xs text-muted underline decoration-border-hover underline-offset-4 transition-colors hover:text-fg">
            archive →
          </Link>
          <a href="/news/rss.xml" className="ml-6 text-xs text-muted underline decoration-border-hover underline-offset-4 transition-colors hover:text-fg">
            rss
          </a>
        </>
      )}
    </NewsPage>
  );
}
