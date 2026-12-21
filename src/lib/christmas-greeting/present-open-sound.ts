/** Drop `present-open.mp3` in `public/christmas/` — see ATTRIBUTION.md */

export const CHRISTMAS_PRESENT_OPEN_SOUND_SRC = "/christmas/present-open.mp3";

export function playPresentOpenSound() {
  if (typeof window === "undefined") return;

  try {
    const audio = new Audio(CHRISTMAS_PRESENT_OPEN_SOUND_SRC);
    audio.volume = 0.6;
    void audio.play().catch(() => {
      /* blocked or missing file */
    });
  } catch {
    /* ignore */
  }
}