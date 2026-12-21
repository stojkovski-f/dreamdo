"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/** Burst decor (floating pop pieces) — wall time from present open */
export const CHRISTMAS_CARD_BURST_MS = 60_000;

/** Snow, stars, Santa, background sparkles */
export const CHRISTMAS_CARD_AMBIENT_MS = 150_000;

/**
 * Stops card animations after timeouts and while the tab is hidden
 * (saves CPU/GPU on long-lived or background tabs).
 */
export function useChristmasCardEffects(opened: boolean) {
  const openedAtRef = useRef<number | null>(null);
  const [clock, setClock] = useState(0);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const syncVisibility = () => {
      setTabVisible(document.visibilityState === "visible");
      setClock(Date.now());
    };

    document.addEventListener("visibilitychange", syncVisibility);
    syncVisibility();

    return () => {
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useLayoutEffect(() => {
    if (!opened) {
      openedAtRef.current = null;
      return;
    }
    openedAtRef.current = Date.now();
    setClock(Date.now());
  }, [opened]);

  useEffect(() => {
    if (!opened) return;

    const tick = setInterval(() => setClock(Date.now()), 1000);
    const stopTick = setTimeout(
      () => clearInterval(tick),
      CHRISTMAS_CARD_AMBIENT_MS + 2000,
    );

    return () => {
      clearInterval(tick);
      clearTimeout(stopTick);
    };
  }, [opened]);

  const elapsed =
    opened && openedAtRef.current !== null
      ? clock - openedAtRef.current
      : Number.POSITIVE_INFINITY;

  const effectsRun = opened && tabVisible;

  return {
    burstActive: effectsRun && elapsed < CHRISTMAS_CARD_BURST_MS,
    ambientActive: effectsRun && elapsed < CHRISTMAS_CARD_AMBIENT_MS,
    sparklesActive:
      (!opened && tabVisible) ||
      (effectsRun && elapsed < CHRISTMAS_CARD_AMBIENT_MS),
    giftFloatActive: !opened && tabVisible,
  };
}