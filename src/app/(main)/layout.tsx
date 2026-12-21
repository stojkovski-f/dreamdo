import type { Metadata } from "next";
import { CreateMenuSlot } from "@/components/CreateMenuSlot";
import { DemoSessionBannerSlot } from "@/components/DemoSessionBannerSlot";
import { HeaderTitle } from "@/components/HeaderTitle";
import { MobileNavProvider, MobileNavToggle } from "@/components/MobileNav";
import { Sidebar } from "@/components/Sidebar";
import { TopPrioNavLabel } from "@/components/TopPrioNavLabel";
import { UserMenuSlot } from "@/components/UserMenuSlot";
import { WorkAreaTitle } from "@/components/WorkAreaTitle";
import { Suspense } from "react";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <MobileNavProvider>
      <div className="flex min-h-screen">
        <Suspense
          fallback={
            <div className="hidden w-56 shrink-0 border-r border-black/10 bg-zinc-50 md:block dark:border-white/10 dark:bg-zinc-950" />
          }
        >
          <Sidebar
            topPrioLabel={
              <Suspense
                fallback={
                  <span className="inline-flex items-center gap-2">
                    top prios (0)
                  </span>
                }
              >
                <TopPrioNavLabel />
              </Suspense>
            }
          />
        </Suspense>
        <main className="min-h-screen min-w-0 flex-1 bg-background">
          <Suspense fallback={null}>
            <DemoSessionBannerSlot />
          </Suspense>
          <header className="relative flex flex-col gap-2 px-4 pt-4 sm:px-8 sm:pt-8">
            <div className="flex items-start justify-between gap-2 md:justify-between">
              <div className="flex min-w-0 flex-1 items-start gap-2">
                <MobileNavToggle />
                <div className="hidden min-w-0 flex-1 md:block">
                  <Suspense
                    fallback={
                      <div className="h-10 min-w-0 flex-1" aria-hidden />
                    }
                  >
                    <HeaderTitle />
                  </Suspense>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Suspense
                  fallback={<div className="h-9 w-24 shrink-0" aria-hidden />}
                >
                  <UserMenuSlot />
                </Suspense>
                <Suspense
                  fallback={<div className="h-9 w-32 shrink-0" aria-hidden />}
                >
                  <CreateMenuSlot />
                </Suspense>
              </div>
            </div>
            <div className="w-full text-right md:hidden">
              <Suspense fallback={<div className="h-16" aria-hidden />}>
                <HeaderTitle />
              </Suspense>
            </div>
            <Suspense fallback={null}>
              <WorkAreaTitle />
            </Suspense>
          </header>
          {children}
        </main>
      </div>
    </MobileNavProvider>
  );
}