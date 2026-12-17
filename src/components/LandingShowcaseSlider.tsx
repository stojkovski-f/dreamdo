"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

const slides = [
  {
    src: "/landing/01-plan-smarter.png",
    alt: "Dreamdo daily overview — organize tasks, projects, and your day",
    width: 802,
    height: 463,
  },
  {
    src: "/landing/02-projects.png",
    alt: "Dreamdo projects view — milestones and progress tracking",
    width: 797,
    height: 463,
  },
  {
    src: "/landing/03-flexible-planning.png",
    alt: "Dreamdo calendar and flexible planning with repeating tasks",
    width: 802,
    height: 415,
  },
  {
    src: "/landing/04-wellbeing.png",
    alt: "Dreamdo feelings tracker — reflect on wellbeing and motivation",
    width: 797,
    height: 415,
  },
] as const;

const AUTO_MS = 7000;

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className="size-5"
    >
      {direction === "left" ? (
        <path d="M12.5 4 7.5 10l5 6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M7.5 4 12.5 10l-5 6" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

export function LandingShowcaseSliderSkeleton({
  withHeading = true,
}: {
  withHeading?: boolean;
}) {
  return (
    <>
      {withHeading ? (
        <>
          <p className="text-center text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
            See it in action
          </p>
          <h2 className="mt-2 text-center text-xl font-semibold tracking-tight md:text-2xl">
            Plan, track, and feel the progress
          </h2>
        </>
      ) : null}
      <div
        className={`${withHeading ? "mt-8" : ""} aspect-[802/463] w-full animate-pulse rounded-2xl border border-black/10 bg-zinc-200/80 dark:border-white/10 dark:bg-zinc-800/80`}
        aria-hidden
      />
    </>
  );
}

export function LandingShowcaseSliderContent() {
  const [index, setIndex] = useState(0);
  const count = slides.length;

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => (i + delta + count) % count);
    },
    [count],
  );

  useEffect(() => {
    const id = window.setInterval(() => go(1), AUTO_MS);
    return () => window.clearInterval(id);
  }, [go]);

  return (
    <>
      <p className="text-center text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
        See it in action
      </p>
      <h2 className="mt-2 text-center text-xl font-semibold tracking-tight md:text-2xl">
        Plan, track, and feel the progress
      </h2>

      <div
        className="relative mt-8"
        aria-roledescription="carousel"
        aria-label="Dreamdo product highlights"
      >
        <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-md dark:border-white/10 dark:bg-zinc-900">
          <div
            className="relative w-full transition-[aspect-ratio] duration-500 ease-out"
            style={{
              aspectRatio: `${slides[index].width} / ${slides[index].height}`,
            }}
          >
            {slides.map((slide, i) => (
              <div
                key={slide.src}
                className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                  i === index ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
                aria-hidden={i !== index}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  width={slide.width}
                  height={slide.height}
                  sizes="(max-width: 768px) 100vw, 1024px"
                  className="h-full w-full object-contain object-center"
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => go(-1)}
            className="hidden rounded-full border border-black/15 p-2 text-zinc-600 hover:bg-black/5 sm:inline-flex dark:border-white/15 dark:text-zinc-300 dark:hover:bg-white/10"
            aria-label="Previous slide"
          >
            <ChevronIcon direction="left" />
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {slides.map((slide, i) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className={`h-2 rounded-full transition-all ${
                  i === index
                    ? "w-6 bg-foreground"
                    : "w-2 bg-zinc-300 hover:bg-zinc-400 dark:bg-zinc-600 dark:hover:bg-zinc-500"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => go(1)}
            className="hidden rounded-full border border-black/15 p-2 text-zinc-600 hover:bg-black/5 sm:inline-flex dark:border-white/15 dark:text-zinc-300 dark:hover:bg-white/10"
            aria-label="Next slide"
          >
            <ChevronIcon direction="right" />
          </button>
        </div>
      </div>
    </>
  );
}