import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import NewsFilter from "@/components/NewsFilter";
import { NewsList } from "@/components/NewsList";
import { NewsPage } from "@/components/NewsPage";
import { portfolio } from "@/data/portfolio";
import { formatDate, newsDays, newsOfDay } from "@/lib/news";

type Props = { params: Promise<{ day: string }> };

export const dynamicParams = false; // every day page is built statically

export function generateStaticParams() {
  return newsDays().map((day) => ({ day }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { day } = await params;
  return {
    title: `News ${formatDate(day)} — ${portfolio.name}`,
    alternates: { canonical: `/news/${day}` },
  };
}

export default async function Day({ params }: Props) {
  const { day } = await params;
  if (!newsDays().includes(day)) notFound();
  const items = newsOfDay(day);
  const sources = [...new Set(items.map((i) => i.source))].sort();

  return (
    <NewsPage path={`news/${day}`} title={formatDate(day)} lead={`${items.length} items`}>
      <NewsFilter sources={sources} />
      <NewsList items={items} />
      <Link href="/news/archive" className="mt-8 inline-block text-xs text-muted underline decoration-border-hover underline-offset-4 transition-colors hover:text-fg">
        ← archive
      </Link>
    </NewsPage>
  );
}
