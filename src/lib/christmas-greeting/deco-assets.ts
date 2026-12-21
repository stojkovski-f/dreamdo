/** Present-open burst: snowflake + candy cane (Openclipart) + star emojis */

export const CHRISTMAS_SNOWFLAKE_SRC = "/christmas/snowflake.svg";
export const CHRISTMAS_CANDY_CANE_SRC = "/christmas/candy-cane.svg";

export const CHRISTMAS_BURST_STAR_EMOJIS = ["⭐", "✨", "🌟"] as const;

export const CHRISTMAS_DECO_BURST_COUNT = 14;

const BURST_SIZE_BASE = 46;
const BURST_SIZE_OFFSETS = [0, 3, -2, 2, 3, 0, -2, 2, 0, 3, -2, 2, 0, 3] as const;
const SNOWFLAKE_SIZE_BONUS = 28;
const SNOWFLAKE_SIZE_STEPS = [0, 14, 24, 10, 32, 16] as const;
/** Pop “coast” ends beyond the message card before easing finishes */
const BURST_RADIUS_BASE = 218;
const BURST_RADIUS_STEP = 34;
const BURST_DRIFT_EXTRA_PX = 380;

export type ChristmasBurstPiece =
  | { kind: "snowflake" }
  | { kind: "candy-cane" }
  | { kind: "emoji"; char: (typeof CHRISTMAS_BURST_STAR_EMOJIS)[number] };

export function burstPieceForIndex(index: number): ChristmasBurstPiece {
  const slot = index % 3;
  if (slot === 0) return { kind: "snowflake" };
  if (slot === 1) return { kind: "candy-cane" };
  const emojiSlot = Math.floor(index / 3);
  return {
    kind: "emoji",
    char:
      CHRISTMAS_BURST_STAR_EMOJIS[
        emojiSlot % CHRISTMAS_BURST_STAR_EMOJIS.length
      ],
  };
}

/** Radial end position from the present (px); angle 0 = right, −π/2 = up */
export function burstMotionForIndex(index: number) {
  const angle =
    (index / CHRISTMAS_DECO_BURST_COUNT) * Math.PI * 2 - Math.PI / 2;
  const distance = BURST_RADIUS_BASE + (index % 5) * BURST_RADIUS_STEP;
  const tx = Math.round(Math.cos(angle) * distance);
  const ty = Math.round(Math.sin(angle) * distance);
  const len = Math.hypot(tx, ty) || 1;
  const driftX = Math.round((tx / len) * BURST_DRIFT_EXTRA_PX);
  const driftY = Math.round((ty / len) * BURST_DRIFT_EXTRA_PX);

  return {
    tx,
    ty,
    driftX,
    driftY,
    size: burstDisplaySize(index, burstPieceForIndex(index)),
  };
}

export function burstDisplaySize(
  index: number,
  piece: ChristmasBurstPiece,
): number {
  const base =
    BURST_SIZE_BASE + (BURST_SIZE_OFFSETS[index] ?? 0);
  if (piece.kind === "snowflake") {
    const snowflakeIndex = Math.floor(index / 3);
    const step =
      SNOWFLAKE_SIZE_STEPS[snowflakeIndex % SNOWFLAKE_SIZE_STEPS.length];
    return base + SNOWFLAKE_SIZE_BONUS + step;
  }
  return base;
}