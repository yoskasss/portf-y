"use client";

// Without a filter the static list (children) is shown; with one, the whole archive is searched.
import { useRef, useState } from "react";
import { NewsList } from "@/components/NewsList";
import type { NewsItem } from "@/lib/news-shared";

const LEVELS = [
  { value: "kev", label: "Actively exploited" },
  { value: "critical", label: "Critical" },
  { value: "high", label: "High" },
];

type Filters = { q: string; source: string; level: string };
type Result = { total: number; items: NewsItem[] };

export default function NewsFilter({ sources, day, children }: { sources: string[]; day?: string; children: React.ReactNode }) {
  const [filters, setFilters] = useState<Filters>({ q: "", source: "", level: "" });
  const [result, setResult] = useState<Result | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const request = useRef<AbortController>(undefined);

  const active = Boolean(filters.q.trim() || filters.source || filters.level);

  const update = (change: Partial<Filters>, delay = 0) => {
    const next = { ...filters, ...change };
    setFilters(next);
    clearTimeout(timer.current);
    request.current?.abort();
    setResult(null);
    if (!next.q.trim() && !next.source && !next.level) return setStatus("idle");

    setStatus("loading");
    timer.current = setTimeout(async () => {
      const controller = new AbortController();
      request.current = controller;
      try {
        const params = new URLSearchParams({ ...next, ...(day ? { day } : {}) });
        const res = await fetch(`/api/news/search?${params}`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        setResult(await res.json());
        setStatus("idle");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }, delay);
  };

  const chip = (key: "level", value: string, label: string) => (
    <button
      key={label}
      type="button"
      aria-pressed={filters[key] === value}
      onClick={() => update({ [key]: value })}
      className={`cursor-pointer border px-3 py-1 text-xs transition-colors duration-200 hover:border-border-hover hover:text-fg ${
        filters[key] === value ? "border-fg text-fg" : "border-border text-fg/80"
      }`}
    >
      {label}
    </button>
  );

  return (
    <>
      <div className="mb-8">
        <input
          type="search"
          value={filters.q}
          maxLength={80}
          onChange={(e) => update({ q: e.target.value }, 300)}
          placeholder={day ? "> search this day (CVE, product…)" : "> search the whole archive (CVE, product…)"}
          aria-label="Search news"
          className="w-full border border-border bg-transparent px-3 py-2 text-sm text-fg placeholder:text-muted focus:border-border-hover"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {chip("level", "", "Any severity")}
          {LEVELS.map((l) => chip("level", l.value, l.label))}
        </div>
        <select
          value={filters.source}
          onChange={(e) => update({ source: e.target.value })}
          aria-label="Source"
          className="mt-2 w-full cursor-pointer border border-border bg-bg px-3 py-2 text-xs text-fg/80 hover:border-border-hover sm:w-auto"
        >
          <option value="">All sources ({sources.length})</option>
          {sources.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {active && (
          <p className="mt-6 text-sm text-muted" aria-live="polite">
            {status === "loading" && "// searching…"}
            {status === "error" && "// search failed, try again"}
            {result && (result.total === 0 ? "// no matching news" : `// ${result.total} matches${result.total > result.items.length ? `, showing ${result.items.length}` : ""}`)}
          </p>
        )}
      </div>
      {active ? result && <NewsList items={result.items} /> : children}
    </>
  );
}
