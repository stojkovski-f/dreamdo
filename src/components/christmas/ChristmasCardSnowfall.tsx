"use client";

import { useMemo, type CSSProperties } from "react";

const SNOWFLAKE_COUNT = 48;

/** Gentle looped snowfall on the opened card — delete with holiday feature */
export function ChristmasCardSnowfall({ active }: { active: boolean }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: SNOWFLAKE_COUNT }, (_, index) => ({
        id: index,
        left: `${(index * 19.7 + 3) % 100}%`,
        size: 2 + (index % 6) * 1.35 + (index % 3) * 0.5,
        opacity: 0.22 + (index % 5) * 0.12,
        duration: 12 + (index % 8) * 2.5,
        delay: (index % 13) * 0.65,
        drift: (index % 2 === 0 ? 1 : -1) * (8 + (index % 4) * 6),
      })),
    [],
  );

  if (!active) return null;

  return (
    <div
      className="christmas-snowfall pointer-events-none absolute inset-0 z-[8] overflow-hidden"
      aria-hidden
    >
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="christmas-snowfall-flake"
          style={
            {
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              "--snow-duration": `${flake.duration}s`,
              "--snow-delay": `${flake.delay}s`,
              "--snow-drift": `${flake.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}