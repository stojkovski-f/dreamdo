"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const visionItems = [
  { href: "/identity", label: "identity" },
  { href: "/feelings", label: "feelings" },
  { href: "/dreams", label: "dreams" },
] as const;

const planningItems = [
  { href: "/week", label: "week" },
  { href: "/month", label: "month" },
  { href: "/repeating", label: "repeating" },
] as const;

const progressItems = [
  { href: "/projects", label: "projects" },
  { href: "/milestones", label: "milestones" },
  { href: "/ideas", label: "ideas" },
] as const;

function linkClass(active: boolean) {
  return `rounded-md px-3 py-2 text-sm ${
    active
      ? "bg-black/10 font-medium text-foreground dark:bg-white/10"
      : "text-zinc-700 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/10"
  }`;
}

function NavLink({
  href,
  label,
  active,
  nested = false,
}: {
  href: string;
  label: React.ReactNode;
  active: boolean;
  nested?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`${linkClass(active)} ${nested ? "ml-4" : ""}`}
    >
      {label}
    </Link>
  );
}

function CollapsibleSection({
  id,
  label,
  open,
  onToggle,
  items,
  pathname,
}: {
  id: string;
  label: string;
  open: boolean;
  onToggle: () => void;
  items: readonly { href: string; label: string }[];
  pathname: string;
}) {
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className={`${linkClass(false)} flex w-full items-center justify-between text-left`}
      >
        {label}
        <span
          aria-hidden
          className={`mr-1 inline-block size-1.5 border-b border-r border-current transition-transform ${
            open ? "rotate-45" : "-rotate-45"
          }`}
        />
      </button>
      {open ? (
        <div id={id} className="mt-1 flex flex-col gap-1">
          {items.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              label={item.label}
              active={pathname === item.href}
              nested
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Sidebar({ topPrioLabel }: { topPrioLabel: React.ReactNode }) {
  const pathname = usePathname();
  const [visionOpen, setVisionOpen] = useState(true);
  const [planningOpen, setPlanningOpen] = useState(true);
  const [progressOpen, setProgressOpen] = useState(true);
  const onVisionPage = visionItems.some((item) => item.href === pathname);
  const onPlanningPage = planningItems.some((item) => item.href === pathname);
  const onProgressPage = progressItems.some((item) => item.href === pathname);

  useEffect(() => {
    if (onVisionPage) setVisionOpen(true);
  }, [onVisionPage]);

  useEffect(() => {
    if (onPlanningPage) setPlanningOpen(true);
  }, [onPlanningPage]);

  useEffect(() => {
    if (onProgressPage) setProgressOpen(true);
  }, [onProgressPage]);

  return (
    <aside className="flex min-h-screen w-56 shrink-0 flex-col border-r border-black/10 bg-zinc-50 dark:border-white/10 dark:bg-zinc-950">
      <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Main">
        <Link
          href="/home"
          aria-current={pathname === "/home" ? "page" : undefined}
          className={`mb-2 block w-full rounded-md border px-3 py-2 text-center text-sm font-medium ${
            pathname === "/home"
              ? "border-foreground bg-foreground text-background"
              : "border-black/15 bg-white text-foreground hover:bg-black/5 dark:border-white/15 dark:bg-zinc-900 dark:hover:bg-white/10"
          }`}
        >
          overview
        </Link>
        <NavLink
          href="/projects"
          label={topPrioLabel}
          active={pathname === "/projects"}
        />
        <NavLink
          href="/tasks"
          label="tasks"
          active={pathname === "/tasks"}
        />
        <CollapsibleSection
          id="vision-items"
          label="vision"
          open={visionOpen}
          onToggle={() => setVisionOpen((open) => !open)}
          items={visionItems}
          pathname={pathname}
        />

        <CollapsibleSection
          id="planning-items"
          label="planning"
          open={planningOpen}
          onToggle={() => setPlanningOpen((open) => !open)}
          items={planningItems}
          pathname={pathname}
        />

        <CollapsibleSection
          id="progress-items"
          label="progress"
          open={progressOpen}
          onToggle={() => setProgressOpen((open) => !open)}
          items={progressItems}
          pathname={pathname}
        />
        <NavLink
          href="/calendar"
          label="calendar"
          active={pathname === "/calendar"}
        />
      </nav>
      <div className="border-t border-black/10 p-3 dark:border-white/10">
        <NavLink
          href="/help"
          label="Help"
          active={pathname === "/help"}
        />
      </div>
    </aside>
  );
}
