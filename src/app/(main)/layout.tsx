import { CreateMenuSlot } from "@/components/CreateMenuSlot";
import { DemoSessionBannerSlot } from "@/components/DemoSessionBannerSlot";
import { HeaderTitle } from "@/components/HeaderTitle";
import { Sidebar } from "@/components/Sidebar";
import { TopPrioNavLabel } from "@/components/TopPrioNavLabel";
import { UserMenuSlot } from "@/components/UserMenuSlot";
import { WorkAreaTitle } from "@/components/WorkAreaTitle";
import { Suspense } from "react";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen">
      <Suspense
        fallback={
          <div className="w-56 shrink-0 border-r border-black/10 bg-zinc-50 dark:border-white/10 dark:bg-zinc-950" />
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
        <header className="relative flex items-start justify-between gap-4 px-8 pt-8">
          <Suspense fallback={<div className="h-10" aria-hidden />}>
            <HeaderTitle />
          </Suspense>
          <Suspense fallback={null}>
            <WorkAreaTitle />
          </Suspense>
          <div className="flex shrink-0 items-center gap-2">
            <Suspense fallback={<div className="h-9 w-24 shrink-0" aria-hidden />}>
              <UserMenuSlot />
            </Suspense>
            <Suspense fallback={<div className="h-9 w-32 shrink-0" aria-hidden />}>
              <CreateMenuSlot />
            </Suspense>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}