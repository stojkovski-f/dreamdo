"use client";

import { usePathname } from "next/navigation";

export function WorkAreaTitle() {
  const pathname = usePathname();
  if (pathname !== "/projects") return null;

  return (
    <h2 className="pointer-events-none absolute inset-x-0 top-8 text-center text-xl font-medium">
      Projects
    </h2>
  );
}
