"use client";

import { ChristmasCardDecorBurst } from "@/components/christmas/ChristmasCardDecorBurst";
import { ChristmasCardSantaSlide } from "@/components/christmas/ChristmasCardSantaSlide";
import { ChristmasCardFallingStars } from "@/components/christmas/ChristmasCardFallingStars";
import { ChristmasCardSnowfall } from "@/components/christmas/ChristmasCardSnowfall";
import "@/components/christmas/christmas-card.css";
import { playPresentOpenSound } from "@/lib/christmas-greeting/present-open-sound";
import { useChristmasCardEffects } from "@/lib/christmas-greeting/use-christmas-card-effects";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";

type Props = {
  toName: string;
  fromName: string;
  message: string;
};

const SPARKLE_COUNT = 14;

export function ChristmasCardExperience({ toName, fromName, message }: Props) {
  const [opened, setOpened] = useState(false);
  const { burstActive, ambientActive, sparklesActive, giftFloatActive } =
    useChristmasCardEffects(opened);

  const sparkles = useMemo(
    () =>
      Array.from({ length: SPARKLE_COUNT }, (_, i) => ({
        id: i,
        left: `${8 + ((i * 37) % 84)}%`,
        top: `${6 + ((i * 23) % 88)}%`,
        delay: `${(i % 7) * 0.35}s`,
        size: i % 3 === 0 ? "0.35rem" : "0.25rem",
      })),
    [],
  );

  const openPresent = useCallback(() => {
    if (opened) return;
    setOpened(true);
    playPresentOpenSound();
  }, [opened]);

  const paragraphs = message.split(/\n\n+/);

  return (
    <div className="christmas-scene relative flex min-h-dvh flex-col overflow-hidden bg-gradient-to-b from-[#0f172a] via-[#14532d] to-[#0f172a] text-zinc-100">
      {sparklesActive ? (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {sparkles.map((s) => (
            <span
              key={s.id}
              className="christmas-sparkle absolute rounded-full bg-amber-200/80"
              style={{
                left: s.left,
                top: s.top,
                width: s.size,
                height: s.size,
                animationDelay: s.delay,
              }}
            />
          ))}
        </div>
      ) : null}

      <ChristmasCardDecorBurst active={burstActive} />
      <ChristmasCardSnowfall active={ambientActive} />
      <ChristmasCardFallingStars active={ambientActive} />
      <ChristmasCardSantaSlide active={ambientActive} />

      <main className="relative z-10 mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-6 py-6">
        {!opened ? (
          <button
            type="button"
            onClick={openPresent}
            className={`group flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-white/5 px-8 py-10 backdrop-blur-sm transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/50 ${giftFloatActive ? "christmas-gift-float" : ""}`}
          >
            <div className="relative h-36 w-32">
              <div
                className="absolute left-1/2 top-0 h-10 w-[110%] -translate-x-1/2 rounded-sm bg-[var(--christmas-red)] shadow-md"
              />
              <div className="absolute bottom-0 left-0 right-0 h-24 rounded-md bg-[var(--christmas-red)] shadow-lg" />
              <div className="absolute bottom-12 left-1/2 h-full w-3 -translate-x-1/2 bg-[var(--christmas-gold)]" />
              <div className="absolute bottom-6 left-0 right-0 h-3 bg-[var(--christmas-gold)]" />
            </div>
            <p className="text-center text-sm text-zinc-200">
              A Christmas surprise for{" "}
              <span className="font-semibold text-white">{toName}</span>
            </p>
            <p className="text-xs text-amber-200/90 group-hover:text-amber-100">
              Tap to open your present
            </p>
          </button>
        ) : (
          <>
            <div
              className="christmas-message-in christmas-message-candy-frame w-full rounded-2xl"
              role="region"
              aria-label="Christmas greeting"
            >
              <div className="christmas-message-card-inner rounded-[calc(1rem-7px)] p-8 shadow-xl">
                <div className="space-y-4 text-center text-lg leading-relaxed text-black">
                  {paragraphs.map((block) => (
                    <p key={block.slice(0, 24)} className="whitespace-pre-line">
                      {block}
                    </p>
                  ))}
                </div>
              </div>
            </div>
            <Link
              href="/christmas/send"
              className="christmas-card-cta-in mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-center text-sm font-medium text-white shadow-md backdrop-blur-sm transition hover:border-white/30 hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/50"
            >
              <span className="text-base leading-none" aria-hidden>
                📜
              </span>
              Send your own greeting to someone
            </Link>
          </>
        )}
      </main>

      <footer className="relative z-10 shrink-0 px-6 pb-5 pt-2 text-center">
        <Link
          href="/?landing=1"
          className="text-xs text-zinc-400/90 transition hover:text-zinc-200"
        >
          Powered by{" "}
          <span className="font-medium text-zinc-300">Dreamdo</span>
          <span className="text-zinc-500"> — for your projects</span>
        </Link>
      </footer>
    </div>
  );
}