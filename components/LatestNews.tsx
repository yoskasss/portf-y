import Link from "next/link";
import { NewsList } from "@/components/NewsList";
import { latestNews } from "@/lib/news";

export function LatestNews() {
  const items = latestNews(5);
  if (items.length === 0) return null;

  return (
    <section id="news" aria-labelledby="news-title" className="border-t border-border py-16 md:py-24">
      <h2 id="news-title" className="text-sm font-semibold"># Security News</h2>
      <div className="mt-8">
        <NewsList items={items} />
      </div>
      <Link href="/news" className="mt-6 inline-block text-xs text-muted underline decoration-border-hover underline-offset-4 transition-colors hover:text-fg">
        all news →
      </Link>
    </section>
  );
}
