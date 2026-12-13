"use client";

// Filters the already rendered list, so the news stays in the static HTML.
import { useState } from "react";

export default function NewsFilter({ sources }: { sources: string[] }) {
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("");
  const [empty, setEmpty] = useState(false);

  const apply = (nextQuery: string, nextSource: string) => {
    setQuery(nextQuery);
    setSource(nextSource);
    const text = nextQuery.trim().toLowerCase();
    let shown = 0;
    document.querySelectorAll<HTMLElement>("[data-news]").forEach((el) => {
      const match =
        (!nextSource || el.dataset.news === nextSource) &&
        (!text || (el.textContent ?? "").toLowerCase().includes(text));
      el.hidden = !match;
      if (match) shown++;
    });
    setEmpty(shown === 0);
  };

  const chip = (value: string, label: string) => (
    <button
      key={label}
      type="button"
      aria-pressed={source === value}
      onClick={() => apply(query, value)}
      className={`cursor-pointer border px-3 py-1 text-xs transition-colors duration-200 hover:border-border-hover hover:text-fg ${
        source === value ? "border-fg text-fg" : "border-border text-fg/80"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="mb-8">
      <input
        type="search"
        value={query}
        onChange={(e) => apply(e.target.value, source)}
        placeholder="> search this page (CVE, product…)"
        aria-label="Search news on this page"
        className="w-full border border-border bg-transparent px-3 py-2 text-sm text-fg placeholder:text-muted focus:border-border-hover"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        {chip("", "All")}
        {sources.map((s) => chip(s, s))}
      </div>
      {empty && <p className="mt-6 text-sm text-muted">{"// no matching news"}</p>}
    </div>
  );
}
