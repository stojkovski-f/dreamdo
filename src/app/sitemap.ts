import { getBasicsArticleSlugs } from "@/lib/basics/articles";
import { getSiteUrl } from "@/lib/site-seo";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: base,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/manifesto`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/signup`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/christmas/send`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.75,
    },
  ];

  const basicsRoutes: MetadataRoute.Sitemap = getBasicsArticleSlugs().map(
    (slug) => ({
      url: `${base}/basics/${slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }),
  );

  return [...staticRoutes, ...basicsRoutes];
}