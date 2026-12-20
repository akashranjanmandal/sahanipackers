import type { MetadataRoute } from "next";
import { CITIES } from "@/lib/cities";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/book/`, lastModified: now, priority: 0.8 },
    { url: `${SITE.url}/packers-and-movers/`, lastModified: now, priority: 0.8 },
    ...CITIES.map((c) => ({ url: `${SITE.url}/packers-and-movers/${c.slug}/`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
