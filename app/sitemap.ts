import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/portfolio";
import { newsDays } from "@/lib/news";

export default function sitemap(): MetadataRoute.Sitemap {
  const days = newsDays();
  return [
    { url: `${SITE_URL}/`, priority: 1 },
    { url: `${SITE_URL}/news`, lastModified: days[0], changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE_URL}/news/archive`, lastModified: days[0], changeFrequency: "daily" },
    ...days.map((day) => ({ url: `${SITE_URL}/news/${day}`, lastModified: day })),
  ];
}
