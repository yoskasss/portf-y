// Server only: reads the news archive. Files are appended by scraper/ and never removed.
import fs from "node:fs";
import path from "node:path";
import type { NewsItem, Severity } from "@/lib/news-shared";

const DIR = path.join(process.cwd(), "data", "news");
const RANK: Record<string, number> = { low: 1, medium: 2, high: 3, critical: 4 };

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

/** Publication time; falls back to (and never exceeds) the time we first saw the item. */
export function timeOf(item: NewsItem): number {
  const added = Date.parse(item.added);
  const raw = /T\d\d:\d\d(:\d\d(\.\d+)?)?$/.test(item.published) ? `${item.published}Z` : item.published;
  const time = Date.parse(raw);
  return Number.isNaN(time) ? added : Math.min(time, added);
}

const cveOf = (item: NewsItem) => `${item.title} ${item.url}`.match(/CVE-\d{4}-\d+/)?.[0];

function scoreInText(text: string): Severity {
  const score = Number(text.match(/CVSS (?:rating of )?(\d+(?:\.\d)?)/)?.[1] ?? 0);
  return score >= 9 ? "critical" : score >= 7 ? "high" : "";
}

let cache: { all: NewsItem[]; byDay: Map<string, NewsItem[]> } | null = null;

function load() {
  if (cache && process.env.NODE_ENV === "production") return cache;

  const byDay = new Map<string, NewsItem[]>();
  for (const day of newsDays()) {
    const lines = fs.readFileSync(path.join(DIR, `${day}.jsonl`), "utf8").split("\n");
    byDay.set(day, lines.filter((l) => l.trim()).map((l) => JSON.parse(l) as NewsItem));
  }
  const all = [...byDay.values()].flat();

  // The same CVE comes from several sources: share what any of them knows.
  const exploited = new Set<string>();
  const severity = new Map<string, Severity>();
  for (const item of all) {
    item.severity ||= scoreInText(item.summary);
    const cve = cveOf(item);
    if (!cve) continue;
    if (item.source === "CISA KEV") exploited.add(cve);
    if (item.severity && (RANK[item.severity] ?? 0) > (RANK[severity.get(cve) ?? ""] ?? 0)) severity.set(cve, item.severity);
  }
  for (const item of all) {
    const cve = cveOf(item);
    item.kev = cve ? exploited.has(cve) : false;
    if (cve && !item.severity) item.severity = severity.get(cve) ?? "";
  }

  cache = { all, byDay };
  return cache;
}

const newestFirst = (a: NewsItem, b: NewsItem) => timeOf(b) - timeOf(a);

/** One queue per source, each newest first. */
function bySource(items: NewsItem[]): NewsItem[][] {
  const groups = new Map<string, NewsItem[]>();
  for (const item of [...items].sort(newestFirst)) {
    const group = groups.get(item.source);
    if (group) group.push(item);
    else groups.set(item.source, [item]);
  }
  return [...groups.values()];
}

/** Takes one item from each source in turn. */
function roundRobin(queues: NewsItem[][], limit = Infinity): NewsItem[] {
  const out: NewsItem[] = [];
  for (let i = 0; out.length < limit; i++) {
    const round = queues.flatMap((q) => (q[i] ? [q[i]] : []));
    if (round.length === 0) break;
    out.push(...round);
  }
  return out.slice(0, limit);
}

/** Newest publication day first; sources are mixed within each day. */
function mix(items: NewsItem[]): NewsItem[] {
  const days = new Map<string, NewsItem[]>();
  for (const item of [...items].sort(newestFirst)) {
    const day = new Date(timeOf(item)).toISOString().slice(0, 10);
    const group = days.get(day);
    if (group) group.push(item);
    else days.set(day, [item]);
  }
  return [...days.values()].flatMap((group) => roundRobin(bySource(group)));
}

export const allNews = (): NewsItem[] => load().all;

export const newsOfDay = (day: string): NewsItem[] => mix(load().byDay.get(day) ?? []);

/** Every source gets a share, so a high-volume one cannot fill the page. */
export const latestNews = (limit: number): NewsItem[] => mix(roundRobin(bySource(load().all), limit));

export const newsSources = (): string[] => [...new Set(load().all.map((i) => i.source))].sort();
