import Image from "next/image";

/** Decorative sticker — asset in `public/christmas/` (see ATTRIBUTION.md). */
export function ChristmasSantaSticker() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute -right-3 -top-4 z-10 rotate-6 select-none sm:-right-5 sm:-top-5"
    >
      <Image
        src="/christmas/santa-sticker.svg"
        alt=""
        width={96}
        height={96}
        unoptimized
        className="h-24 w-24 object-contain drop-shadow-md"
      />
    </span>
  );
}