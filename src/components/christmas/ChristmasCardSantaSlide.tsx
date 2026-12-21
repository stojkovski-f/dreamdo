"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const SANTA_SLIDE_SRC = "/christmas/santa-slide.svg";
const SLIDE_MS = 10_000;
const PAUSE_MIN_MS = 2_000;
const PAUSE_MAX_MS = 7_000;
const FIRST_PASS_DELAY_MS = 900;

function randomPauseMs() {
  return PAUSE_MIN_MS + Math.random() * (PAUSE_MAX_MS - PAUSE_MIN_MS);
}

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const id = window.setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        window.clearTimeout(id);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}

type Pass = { id: number; toRight: boolean };

/** Card-only Santa pass — see `public/christmas/ATTRIBUTION.md` */
export function ChristmasCardSantaSlide({ active }: { active: boolean }) {
  const [pass, setPass] = useState<Pass | null>(null);

  useEffect(() => {
    if (!active) {
      setPass(null);
      return;
    }

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const ac = new AbortController();
    let passId = 0;
    let toRight = true;

    const loop = async () => {
      try {
        await sleep(FIRST_PASS_DELAY_MS, ac.signal);
        while (!ac.signal.aborted) {
          passId += 1;
          setPass({ id: passId, toRight });
          await sleep(SLIDE_MS, ac.signal);
          setPass(null);
          await sleep(randomPauseMs(), ac.signal);
          toRight = !toRight;
        }
      } catch {
        /* aborted */
      }
    };

    void loop();

    return () => {
      ac.abort();
      setPass(null);
    };
  }, [active]);

  if (!active) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[12] overflow-hidden"
      aria-hidden
    >
      {pass ? (
        <Image
          key={pass.id}
          src={SANTA_SLIDE_SRC}
          alt=""
          width={160}
          height={160}
          unoptimized
          className={
            pass.toRight
              ? "christmas-santa-slide-img christmas-santa-slide-to-right object-contain drop-shadow-lg"
              : "christmas-santa-slide-img christmas-santa-slide-to-left object-contain drop-shadow-lg"
          }
        />
      ) : null}
    </div>
  );
}