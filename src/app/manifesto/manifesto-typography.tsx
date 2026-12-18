import {
  Cinzel,
  Cormorant_Garamond,
  Nothing_You_Could_Do,
  Oswald,
  Source_Serif_4,
} from "next/font/google";
import type { ReactNode } from "react";

/** 1 — small engraved page label */
export const manifestoLabel = Cinzel({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

/** Gray accent interludes */
export const manifestoAccent = manifestoLabel;

/** Hero subtitle only — distinct from body & accents */
export const manifestoHero = Oswald({
  weight: "600",
  subsets: ["latin"],
  display: "swap",
});

/** 3 — thin display (closing rally, moments) */
export const manifestoDisplay = Cormorant_Garamond({
  weight: ["300", "600"],
  subsets: ["latin"],
  display: "swap",
});

/** 4 — reading body */
export const manifestoBody = Source_Serif_4({
  weight: ["400", "600"],
  subsets: ["latin"],
  display: "swap",
});

/** ManifestoLead — loose pen (Homemade_Apple-ish, less messy) */
const manifestoScript = Nothing_You_Could_Do({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

/** Shared styles for {@link ManifestoLead} (inline-safe). */
export const manifestoLeadClassName = `${manifestoScript.className} text-[1.05rem] leading-[1.3] text-[color:var(--manifesto-pen-ink)] md:text-[1.45rem] md:leading-[1.28]`;

export function ManifestoLead({ children }: { children: ReactNode }) {
  return <p className={manifestoLeadClassName}>{children}</p>;
}

export function ManifestoP({ children }: { children: ReactNode }) {
  return (
    <p
      className={`${manifestoBody.className} text-base leading-[1.75] text-zinc-500 dark:text-zinc-400 md:text-lg`}
    >
      {children}
    </p>
  );
}

export function ManifestoGrayHighlight({ children }: { children: ReactNode }) {
  return (
    <p
      className={`${manifestoBody.className} text-base leading-[1.75] text-zinc-500 dark:text-zinc-400 md:text-lg`}
    >
      <span className="box-decoration-clone bg-zinc-200/90 px-1 py-0.5 dark:bg-zinc-700/55">
        {children}
      </span>
    </p>
  );
}

const accentLineClass = `py-2 text-2xl leading-snug tracking-wide text-zinc-500 md:text-3xl dark:text-zinc-400`;

export function ManifestoBeat({ children }: { children: ReactNode }) {
  return (
    <p
      className={`${manifestoAccent.className} py-2 text-2xl leading-snug tracking-wide text-zinc-900 dark:text-zinc-100 md:text-3xl`}
    >
      {children}
    </p>
  );
}

export function ManifestoAside({ children }: { children: ReactNode }) {
  return (
    <p className={`${manifestoAccent.className} ${accentLineClass}`}>
      {children}
    </p>
  );
}

export function ManifestoHeroSubtitle({ children }: { children: ReactNode }) {
  return (
    <p
      className={`${manifestoHero.className} mt-6 text-center text-[1.5rem] uppercase leading-tight tracking-wide text-foreground sm:text-[1.85rem] md:mt-8 md:text-[2rem]`}
    >
      {children}
    </p>
  );
}

export function ManifestoMoment({ children }: { children: ReactNode }) {
  return (
    <p
      className={`${manifestoDisplay.className} text-2xl font-light leading-snug text-foreground md:text-3xl`}
    >
      {children}
    </p>
  );
}