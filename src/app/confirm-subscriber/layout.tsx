import { Suspense } from "react";

export default function ConfirmSubscriberLayout({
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