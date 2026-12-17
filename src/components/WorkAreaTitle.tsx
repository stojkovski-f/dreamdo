"use client";

import { usePathname } from "next/navigation";

export function WorkAreaTitle() {
  const pathname = usePathname();
  if (pathname !== "/projects") return null;

  return (
    <>
      <h2 className="mt-2 w-full text-left text-xl font-bold tracking-tight text-foreground md:hidden">
        Projects
      </h2>
      <h2 className="pointer-events-none absolute inset-x-0 top-8 hidden text-center text-xl font-medium md:block">
        Projects
      </h2>
    </>
  );
}
