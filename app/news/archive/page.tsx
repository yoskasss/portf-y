import type { Metadata } from "next";
import Link from "next/link";
import { NewsPage } from "@/components/NewsPage";
import { portfolio } from "@/data/portfolio";
import { formatDate, newsDays, newsOfDay } from "@/lib/news";

export const metadata: Metadata = {
  title: `News Archive — ${portfolio.name}`,
  alternates: { canonical: "/news/archive" },
};

export default function Archive() {
  const days = newsDays().map((day) => ({ day, count: newsOfDay(day).length }));
  const total = days.reduce((sum, d) => sum + d.count, 0);

  return (
    <NewsPage path="news/archive" title="Archive" lead={`${total} items · ${days.length} days`}>
      <ul className="border-t border-border">
        {days.map(({ day, count }) => (
          <li key={day} className="border-b border-border">
            <Link href={`/news/${day}`} className="group flex items-center justify-between py-3">
              <span className="text-sm text-fg">{formatDate(day)}</span>
              <span className="text-xs text-muted group-hover:text-fg">{count} items →</span>
            </Link>
          </li>
        ))}
      </ul>
    </NewsPage>
  );
}
