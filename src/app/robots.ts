import { getSiteUrl, privateAppPathPrefixes } from "@/lib/site-seo";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [...privateAppPathPrefixes],
    },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}