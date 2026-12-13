import { ArrowUpRight } from "lucide-react";
import { isRealUrl } from "@/data/portfolio";
import { formatDate, type NewsItem } from "@/lib/news";

export function NewsList({ items }: { items: NewsItem[] }) {
  return (
    <ul className="border-t border-border">
      {items.map((item) => {
        const inner = (
          <>
            <span className="flex flex-wrap gap-x-3 text-xs text-muted">
              <span>#&nbsp;{item.source}</span>
              {item.published && <span className="text-muted/70">{formatDate(item.published)}</span>}
            </span>
            <span className="mt-1 flex items-start justify-between gap-3">
              <span className="min-w-0 text-sm font-semibold text-fg [overflow-wrap:anywhere]">{item.title}</span>
              <ArrowUpRight aria-hidden="true" size={14} className="mt-1 shrink-0 text-muted transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
            </span>
            {item.summary && !item.title.includes(item.summary) && (
              <span className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted [overflow-wrap:anywhere]">{item.summary}</span>
            )}
          </>
        );
        return (
          <li key={item.key} data-news={item.source} className="border-b border-border [content-visibility:auto] [contain-intrinsic-size:auto_9rem]">
            {isRealUrl(item.url) ? (
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block py-4">{inner}</a>
            ) : (
              <div className="group block py-4">{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
