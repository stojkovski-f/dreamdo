import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Christmas greetings",
  robots: { index: true, follow: true },
};

export default function ChristmasLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen">
      <Suspense fallback={<p className="p-10 text-center text-sm text-zinc-400">Loading…</p>}>
        {children}
      </Suspense>
    </div>
  );
}