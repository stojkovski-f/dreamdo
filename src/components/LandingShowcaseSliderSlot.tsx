"use client";

import {
  LandingShowcaseSliderContent,
  LandingShowcaseSliderSkeleton,
} from "@/components/LandingShowcaseSlider";
import { lazy, Suspense, useEffect, useRef, useState } from "react";

const LazyShowcase = lazy(() =>
  import("@/components/LandingShowcaseSlider").then((m) => ({
    default: m.LandingShowcaseSliderContent,
  })),
);

export function LandingShowcaseSliderSlot() {
  const rootRef = useRef<HTMLElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={rootRef} className="mt-16" aria-label="Product tour">
      {shouldLoad ? (
        <Suspense fallback={<LandingShowcaseSliderSkeleton />}>
          <LazyShowcase />
        </Suspense>
      ) : (
        <LandingShowcaseSliderSkeleton />
      )}
    </section>
  );
}