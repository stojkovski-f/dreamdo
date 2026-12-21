import { siteName } from "@/lib/site-seo";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Early access",
  description: `Join the ${siteName} waitlist — get notified at launch and early subscriber offers.`,
  alternates: { canonical: "/signup" },
  openGraph: {
    url: "/signup",
    title: `Early access | ${siteName}`,
    description: `Join the ${siteName} waitlist — get notified at launch and early subscriber offers.`,
  },
};

export default function SignUpLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-10 dark:bg-zinc-950">
      <Suspense fallback={<p className="text-sm text-zinc-400">Loading…</p>}>
        {children}
      </Suspense>
    </div>
  );
}