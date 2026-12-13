import type { Metadata } from "next";

/** Title, canonical URL, RSS discovery and the social share card of a page. */
export function pageMeta(title: string, description: string, path: string, card: "home" | "news" = "news"): Metadata {
  const image = { url: `/og/${card}`, width: 1200, height: 630, alt: title };
  return {
    title,
    description,
    alternates: { canonical: path, types: { "application/rss+xml": "/news/rss.xml" } },
    openGraph: { title, description, url: path, type: "website", siteName: "yoskass.dev", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
