// Types and helpers that are safe to use in both server and client code.
export type Severity = "critical" | "high" | "medium" | "low" | "";

export type NewsItem = {
  key: string;
  source: string;
  title: string;
  url: string;
  summary: string;
  published: string;
  added: string;
  severity?: Severity;
  /** In the CISA Known Exploited Vulnerabilities catalogue. */
  kev?: boolean;
};

const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Formats ISO / RSS dates; anything else is shown as is. */
export function formatDate(value: string): string {
  const time = value.length >= 10 ? Date.parse(value) : NaN;
  return Number.isNaN(time) ? value : dayFormat.format(time);
}
