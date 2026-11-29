"use client";

import { useEffect, useState } from "react";

const nf = new Intl.NumberFormat("tr-TR");
const SESSION_KEY = "portf-y:counted";

export default function VisitorCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    // Count once per browser session; otherwise just read the value.
    let alreadyCounted = false;
    try {
      alreadyCounted = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {}

    fetch("/api/visits", {
      method: alreadyCounted ? "GET" : "POST",
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || typeof data.count !== "number") return;
        setCount(data.count);
        try {
          sessionStorage.setItem(SESSION_KEY, "1");
        } catch {}
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  // Hide entirely if the counter backend isn't configured / reachable.
  if (count === null) return null;

  return (
    <p className="font-mono text-sm text-muted" aria-live="polite">
      <span className="text-fg">{nf.format(count)}</span> ziyaretçi
    </p>
  );
}
