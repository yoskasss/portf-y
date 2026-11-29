import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const YT_KEY = process.env.YOUTUBE_API_KEY;
const YT_HANDLE = process.env.YOUTUBE_HANDLE ?? "yoskasss";

// Cached server-side for 60s so the YouTube quota isn't burned by polling.
async function youtubeSubscribers(): Promise<number | null> {
  if (!YT_KEY) return null;
  try {
    const url =
      "https://www.googleapis.com/youtube/v3/channels" +
      `?part=statistics&forHandle=${encodeURIComponent(YT_HANDLE)}&key=${YT_KEY}`;
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const json = await res.json();
    const n = Number(json?.items?.[0]?.statistics?.subscriberCount);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const youtube = await youtubeSubscribers();
  return NextResponse.json(
    { youtube },
    { headers: { "Cache-Control": "no-store" } },
  );
}
