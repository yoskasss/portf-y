"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { followers, isRealUrl } from "@/data/portfolio";

const nf = new Intl.NumberFormat("tr-TR");
const POLL_MS = 60_000;

export default function FollowerStats() {
  const [live, setLive] = useState<Record<string, number>>({});

  useEffect(() => {
    let stop = false;
    const load = async () => {
      try {
        const res = await fetch("/api/followers", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (stop) return;
        const next: Record<string, number> = {};
        for (const [k, v] of Object.entries(data)) {
          if (typeof v === "number") next[k] = v;
        }
        setLive(next);
      } catch {}
    };
    load();
    const id = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, POLL_MS);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, []);

  const rows = followers.map((f) => ({
    ...f,
    count: f.live && live[f.live] !== undefined ? live[f.live] : f.count,
  }));
  const total = rows.reduce((sum, r) => sum + r.count, 0);

  return (
    <div className="w-full max-w-sm">
      <h2 className="text-sm font-semibold"># Followers</h2>
      <p className="mt-4 text-4xl font-semibold tracking-tight" aria-live="polite">
        {nf.format(total)}
        <span className="ml-2 text-sm font-normal text-muted">takipçi</span>
      </p>

      <ul className="mt-6 divide-y divide-border border-y border-border">
        {rows.map((r) => {
          const inner = (
            <>
              <span className="text-sm text-fg">{r.platform}</span>
              <span className="flex items-center gap-2 text-xs text-muted">
                {nf.format(r.count)}
                {r.live && live[r.live] !== undefined && (
                  <span
                    aria-label="canlı"
                    title="canlı"
                    className="h-1.5 w-1.5 rounded-full bg-fg/70"
                  />
                )}
                {isRealUrl(r.url) && (
                  <ArrowUpRight
                    aria-hidden="true"
                    size={14}
                    className="transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg"
                  />
                )}
              </span>
            </>
          );
          return (
            <li key={r.platform}>
              {isRealUrl(r.url) ? (
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between py-3"
                >
                  {inner}
                </a>
              ) : (
                <div className="flex items-center justify-between py-3">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
