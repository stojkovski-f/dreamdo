"use client";

import { manifestoLeadClassName } from "@/app/manifesto/manifesto-typography";
import { LandingBasicsSection } from "@/components/LandingBasicsSection";
import { LandingShowcaseSliderSlot } from "@/components/LandingShowcaseSliderSlot";
import type { BasicsArticleMeta } from "@/lib/basics/articles";
import { isDemoProvisioningEnabledClient } from "@/lib/demo-env";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const features = [
  {
    title: "Projects with momentum",
    body: "Define next steps, timelines, and updates — designed to keep you going beyond the initial spark.",
  },
  {
    title: "Tasks that fit your life",
    body: "Today, upcoming, repeating schedules, and calendar — life changes, dreamdo helps you adapt.",
  },
  {
    title: "Feelings & milestones",
    body: "Track how achievements feel, not only what you checked off. Motivation built in.",
  },
  {
    title: "Objectives & vision",
    body: "We are what we repeatedly do - stay on track with your long-term vision and aligned with why it matters to you.",
  },
] as const;

export function LandingPage({
  basicsArticles,
}: {
  basicsArticles: BasicsArticleMeta[];
}) {
  const [banner, setBanner] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

  useEffect(() => {
    if (!banner) return;
    const timer = window.setTimeout(() => setBanner(null), 10_000);
    return () => window.clearTimeout(timer);
  }, [banner]);

  const tryDemo = useCallback(async () => {
    if (!isDemoProvisioningEnabledClient()) {
      setBanner(
        "Demo is off. Set DEMO_PROVISIONING=true and NEXT_PUBLIC_DEMO_PROVISIONING=true in .env.local, then restart the dev server.",
      );
      return;
    }

    setDemoLoading(true);
    try {
      const response = await fetch("/api/demo/start", { method: "POST" });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as {
          message?: string;
        };
        setBanner(
          body.message ??
            "Demo is not available right now. Try again on production.",
        );
        return;
      }
      window.location.href = "/home";
    } catch {
      setBanner("Could not start demo. Please try again later.");
    } finally {
      setDemoLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 via-white to-zinc-100 text-foreground dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      {banner ? (
        <div
          role="status"
          className="fixed inset-x-0 top-0 z-50 border-b border-amber-200/80 bg-amber-50 px-4 py-3 text-center text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/90 dark:text-amber-100"
        >
          {banner}
        </div>
      ) : null}

      <header
        className={`mx-auto flex max-w-5xl items-center justify-between px-6 py-6 ${banner ? "pt-16" : ""}`}
      >
        <Link
          href="/"
          className="inline-flex shrink-0 flex-col gap-1"
          aria-label="Dreamdo home"
        >
          <Image
            src="/dreamdo-logo.png"
            alt="Dreamdo"
            width={600}
            height={94}
            priority
            className="h-9 w-auto dark:brightness-0 dark:invert"
          />
          <span className="text-xs font-medium tracking-wide text-zinc-500 dark:text-zinc-400">
            For your projects.
          </span>
        </Link>
        <nav className="flex items-center gap-5 text-sm font-medium">
          <Link
            href="/signup"
            className="hidden text-zinc-600 hover:text-foreground sm:inline dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Sign up
          </Link>
          <Link
            href="/login"
            className="text-zinc-600 hover:text-foreground dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            Log in
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-6 pb-20 pt-8 md:pt-14">
        <section className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-zinc-500">
            Time to work on your stuff.
          </p>
          <h1 className="font-landing mt-4 text-4xl font-semibold tracking-tight text-foreground md:text-6xl md:leading-[1.1]">
            Personal productivity unlocked.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-300 md:max-w-3xl">
            Big dreams are nothing more than a series of small steps...
            <span className="md:whitespace-nowrap">
              {" "}in the{" "}
              <span className={manifestoLeadClassName}>right direction</span>.
            </span>
            <span className="md:block">
              {" "}Dreamdo helps you stay organized and motivated. Get the
              clarity you need to not only move forward, but feel aligned and
              good about your progress.
            </span>
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => void tryDemo()}
              disabled={demoLoading}
              className="rounded-full bg-foreground px-8 py-3 text-sm font-medium text-background shadow-sm hover:opacity-90 disabled:opacity-60"
            >
              {demoLoading ? "Starting demo…" : "Try our demo"}
            </button>
            <Link
              href="/signup"
              className="rounded-full border border-black/15 px-8 py-3 text-sm font-medium hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
            >
              Get early access ✨
            </Link>
          </div>
        </section>

        <Link
          href="/manifesto"
          className="mt-16 flex w-full items-center justify-center rounded-2xl border border-black/15 bg-white/60 px-5 py-4 text-sm text-zinc-600 shadow-sm transition-colors hover:bg-white/90 dark:border-white/15 dark:bg-zinc-900/50 dark:text-zinc-400 dark:hover:bg-zinc-900/80"
        >
          <span className="inline-flex flex-col items-center justify-center gap-2 text-center sm:flex-row sm:flex-wrap sm:gap-x-3 sm:gap-y-1">
            <span className="text-2xl leading-none" aria-hidden>
              📑
            </span>
            <span className="flex flex-col items-center gap-1 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-1.5">
              <span>Who is this app for?</span>
              <span className="font-medium text-foreground underline underline-offset-2">
                Read the Dreamdo manifesto.
              </span>
            </span>
          </span>
        </Link>

        <section className="mt-6 grid gap-6 sm:grid-cols-2">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-black/10 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-zinc-900/80"
            >
              <h2 className="text-base font-semibold tracking-tight">
                {feature.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {feature.body}
              </p>
            </article>
          ))}
        </section>

        <LandingBasicsSection articles={basicsArticles} />

        <LandingShowcaseSliderSlot />

        <section className="mt-16 rounded-2xl border border-black/10 bg-zinc-900 px-8 py-10 text-center text-zinc-100 dark:border-white/10 dark:bg-zinc-800">
          <h2 className="font-landing text-2xl md:text-3xl">
            Your projects. Your pace. Your energy.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-300">
            Dreamdo is personal productivity — no shared workspaces, no status meetings. 
            Just a singleminded focus on finding your path forward in a way that aligns with you. One Step at a Time.
          </p>
        </section>
      </main>
    </div>
  );
}