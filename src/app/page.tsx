import { LandingPage } from "@/components/LandingPage";
import { getBasicsArticleSummaries } from "@/lib/basics/articles";

export default function MarketingHomePage() {
  const basicsArticles = getBasicsArticleSummaries();
  return <LandingPage basicsArticles={basicsArticles} />;
}