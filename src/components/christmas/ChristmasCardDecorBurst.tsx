import {
  burstMotionForIndex,
  burstPieceForIndex,
  CHRISTMAS_CANDY_CANE_SRC,
  CHRISTMAS_DECO_BURST_COUNT,
  CHRISTMAS_SNOWFLAKE_SRC,
} from "@/lib/christmas-greeting/deco-assets";
import Image from "next/image";
import { useMemo, type CSSProperties, type ReactNode } from "react";

export function ChristmasCardDecorBurst({ active }: { active: boolean }) {
  const items = useMemo(
    () =>
      Array.from({ length: CHRISTMAS_DECO_BURST_COUNT }, (_, index) => ({
        index,
        piece: burstPieceForIndex(index),
        ...burstMotionForIndex(index),
      })),
    [],
  );

  if (!active) return null;

  return (
    <div
      className="christmas-deco-burst-layer pointer-events-none absolute inset-0 z-20 overflow-visible"
      aria-hidden
    >
      {items.map((item) => {
        const motionStyle = {
          "--tx": `${item.tx}px`,
          "--ty": `${item.ty}px`,
          "--drift-x": `${item.driftX}px`,
          "--drift-y": `${item.driftY}px`,
          "--size": `${item.size}px`,
          "--spin-duration": `${4.5 + (item.index % 5) * 0.8}s`,
        } as CSSProperties;

        let body: ReactNode;

        if (item.piece.kind === "emoji") {
          body = (
            <span className="christmas-deco-thrown-emoji drop-shadow-md">
              {item.piece.char}
            </span>
          );
        } else {
          const isCandy = item.piece.kind === "candy-cane";
          const box = item.size;
          const width = isCandy ? Math.round(box * 0.44) : box;
          const height = isCandy ? Math.round(box * 0.92) : box;
          body = (
            <Image
              src={isCandy ? CHRISTMAS_CANDY_CANE_SRC : CHRISTMAS_SNOWFLAKE_SRC}
              alt=""
              width={width}
              height={height}
              unoptimized
              className="object-contain drop-shadow-md"
              style={{ width: `${width}px`, height: `${height}px` }}
            />
          );
        }

        return (
          <span
            key={item.index}
            className="christmas-deco-host"
            style={motionStyle}
          >
            <span className="christmas-deco-body">{body}</span>
          </span>
        );
      })}
    </div>
  );
}