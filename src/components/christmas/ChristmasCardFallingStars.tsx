"use client";

import { useMemo, type CSSProperties } from "react";

const FALLING_STAR_COUNT = 9;

/** Half the prior burn (was 2× snow duration) */
function fallingStarDurationSeconds(index: number) {
  const snowDuration = 12 + (index % 8) * 2.5;
  return snowDuration;
}

/** Pseudo-random start height anywhere on the viewport */
function fallingStarStartYvh(index: number) {
  return -6 + ((index * 37.1 + 11) % 78);
}

/** Occasional ⭐ shooting stars on the opened card */
export function ChristmasCardFallingStars({ active }: { active: boolean }) {
  const stars = useMemo(
    () =>
      Array.from({ length: FALLING_STAR_COUNT }, (_, index) => ({
        id: index,
        left: `${(index * 23.7 + 11) % 92}%`,
        size: 8 + (index % 4) * 2,
        startYvh: fallingStarStartYvh(index),
        duration: fallingStarDurationSeconds(index),
        delay: index * 3.2 + (index % 3) * 0.55,
        drift: Math.round(
          ((index % 2 === 0 ? 1 : -1) * (28 + (index % 4) * 18)) / 2,
        ),
        flicker: 0.7 + (index % 4) * 0.15,
        spin: 3.2 + (index % 5) * 0.7,
      })),
    [],
  );

  if (!active) return null;

  return (
    <div
      className="christmas-falling-stars pointer-events-none absolute inset-0 z-[9] overflow-hidden"
      aria-hidden
    >
      {stars.map((star) => (
        <span
          key={star.id}
          className="christmas-falling-star"
          style={
            {
              left: star.left,
              "--star-size": `${star.size}px`,
              "--star-start-y": `${star.startYvh}vh`,
              "--star-travel-y": "58vh",
              "--star-duration": `${star.duration}s`,
              "--star-delay": `${star.delay}s`,
              "--star-drift": `${star.drift}px`,
              "--flicker-duration": `${star.flicker}s`,
              "--star-spin-duration": `${star.spin}s`,
              "--tail-length": `${Math.round(star.size * 6.2)}px`,
            } as CSSProperties
          }
        >
          <span className="christmas-falling-star-stack">
            <span className="christmas-falling-star-tail" />
            <span className="christmas-falling-star-tail christmas-falling-star-tail-glow" />
            <span className="christmas-falling-star-glyph-wrap">
              <span className="christmas-falling-star-glyph" aria-hidden>
                ⭐
              </span>
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}