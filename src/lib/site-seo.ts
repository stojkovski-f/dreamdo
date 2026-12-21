import { getAppBaseUrl } from "@/lib/app-url";
import type { Metadata } from "next";

export const siteName = "Dreamdo";

export const siteTagline = "Personal productivity for dreamers and makers";

export const siteDescription =
  "Dreamdo helps you turn meaningful projects into real progress — tasks, calendar, milestones, and feelings that fit your life. Try the prototype or join early access.";

export function getSiteUrl(): string {
  return getAppBaseUrl();
}

/** Paths that require login; excluded from sitemap and blocked in robots.txt */
export const privateAppPathPrefixes = [
  "/home",
  "/calendar",
  "/week",
  "/month",
  "/tasks",
  "/projects",
  "/dreams",
  "/ideas",
  "/feelings",
  "/identity",
  "/milestones",
  "/upcoming",
  "/vision",
  "/repeating",
  "/help",
  "/settings",
  "/api/",
  "/login",
  "/forgot-password",
  "/reset-password",
  "/confirm-subscriber",
] as const;

export const rootMetadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${siteName} — ${siteTagline}`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName,
    title: `${siteName} — ${siteTagline}`,
    description: siteDescription,
  },
  twitter: {
    card: "summary",
    title: `${siteName} — ${siteTagline}`,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};