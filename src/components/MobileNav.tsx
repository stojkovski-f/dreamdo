"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

type MobileNavContextValue = {
  open: boolean;
  openNav: () => void;
  closeNav: () => void;
};

const MobileNavContext = createContext<MobileNavContextValue | null>(null);

export function MobileNavProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  const openNav = useCallback(() => setOpen(true), []);
  const closeNav = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeNav();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeNav]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  return (
    <MobileNavContext.Provider value={{ open, openNav, closeNav }}>
      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={closeNav}
        />
      ) : null}
      {children}
    </MobileNavContext.Provider>
  );
}

export function useMobileNav() {
  const context = useContext(MobileNavContext);
  if (!context) {
    throw new Error("useMobileNav must be used within MobileNavProvider");
  }
  return context;
}

export function MobileNavToggle() {
  const { open, openNav } = useMobileNav();

  return (
    <button
      type="button"
      aria-label="Open navigation"
      aria-expanded={open}
      onClick={openNav}
      className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-black/15 bg-white text-foreground hover:bg-black/5 md:hidden dark:border-white/15 dark:bg-zinc-900 dark:hover:bg-white/10"
    >
      <span className="flex flex-col gap-1" aria-hidden>
        <span className="block h-0.5 w-4 bg-current" />
        <span className="block h-0.5 w-4 bg-current" />
        <span className="block h-0.5 w-4 bg-current" />
      </span>
    </button>
  );
}