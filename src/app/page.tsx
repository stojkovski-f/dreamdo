import { LandingPage } from "@/components/LandingPage";
import { getBasicsArticleSummaries } from "@/lib/basics/articles";
import { siteDescription, siteName, siteTagline } from "@/lib/site-seo";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `${siteName} — ${siteTagline}`,
  description: siteDescription,
  alternates: { canonical: "/" },
  openGraph: {
    url: "/",
    title: `${siteName} — ${siteTagline}`,
    description: siteDescription,
  },
};

export default function MarketingHomePage() {
  const basicsArticles = getBasicsArticleSummaries();
  return <LandingPage basicsArticles={basicsArticles} />;
}