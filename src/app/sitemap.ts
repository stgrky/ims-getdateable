import type { MetadataRoute } from "next";

import { getEpisodes } from "@/lib/podcast";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://dateableaf.com";
  const episodes = await getEpisodes();
  return [
    ...["", "/podcast", "/origin-story", "/community", "/contact"].map((path) => ({ url: base + path })),
    ...episodes.map((e) => ({ url: `${base}/podcast/${e.slug}`, lastModified: e.publishedAt })),
  ];
}
