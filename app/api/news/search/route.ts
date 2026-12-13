import { NextRequest, NextResponse } from "next/server";
import { allNews, timeOf } from "@/lib/news";

const LIMIT = 100;

export function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const q = (p.get("q") ?? "").trim().toLowerCase().slice(0, 80);
  const source = p.get("source");
  const level = p.get("level");
  const day = p.get("day");

  const found = allNews().filter(
    (i) =>
      (!source || i.source === source) &&
      (!level || (level === "kev" ? i.kev : i.severity === level)) &&
      (!day || i.added.startsWith(day)) &&
      (!q || `${i.title} ${i.summary} ${i.source}`.toLowerCase().includes(q)),
  );
  const items = found.sort((a, b) => timeOf(b) - timeOf(a)).slice(0, LIMIT);

  return NextResponse.json(
    { total: found.length, items },
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" } },
  );
}
