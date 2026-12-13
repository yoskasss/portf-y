// Reads the news archive at build time. Files are appended by scraper/ and never removed.
import fs from "node:fs";
import path from "node:path";

export type NewsItem = {
  key: string;
  source: string;
  title: string;
  url: string;
  summary: string;
  published: string;
  added: string;
};

const DIR = path.join(process.cwd(), "data", "news");

/** Days that have news, newest first. */
export function newsDays(): string[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.jsonl$/.test(f))
    .map((f) => f.slice(0, 10))
    .sort()
    .reverse();
}

export function newsOfDay(day: string): NewsItem[] {
  return fs
    .readFileSync(path.join(DIR, `${day}.jsonl`), "utf8")
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line) as NewsItem)
    .sort((a, b) => b.added.localeCompare(a.added)); // stable: source order kept
}

export function latestNews(limit: number): NewsItem[] {
  const out: NewsItem[] = [];
  for (const day of newsDays()) {
    out.push(...newsOfDay(day));
    if (out.length >= limit) break;
  }
  return out.slice(0, limit);
}

const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Formats ISO / RSS dates; anything else is shown as is. */
export function formatDate(value: string): string {
  const time = value.length >= 10 ? Date.parse(value) : NaN;
  return Number.isNaN(time) ? value : dayFormat.format(time);
}
