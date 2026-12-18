import { ProjectStatus } from "@/generated/prisma/enums";

export type DemoProjectFingerprint = {
  name: string;
  goal: string | null;
  description: string | null;
  status: ProjectStatus;
  isPrio: boolean;
};

export type DemoTaskFingerprint = {
  name: string;
  repeating: string;
  count: number;
  checked: number;
  scheduledAt: Date | null;
};

export type DemoIdentityFingerprint = {
  iam: string;
  because: string | null;
  when: string | null;
};

export type DemoDreamFingerprint = {
  description: string;
};

export type DemoUserFingerprints = {
  projects: DemoProjectFingerprint[];
  tasks: DemoTaskFingerprint[];
  identities: DemoIdentityFingerprint[];
  dreams: DemoDreamFingerprint[];
};

/** Field shapes for demo seed rows (used to find leaks on member accounts). */
export function buildDemoSeedFingerprints(
  now = new Date(),
): DemoUserFingerprints {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  return {
    projects: [
      {
        name: "Write the novel draft",
        description: "A personal creative project — 30 minutes most days.",
        status: ProjectStatus.active,
        isPrio: true,
        goal: "Finish a rough first draft",
      },
      {
        name: "Morning movement",
        description: null,
        status: ProjectStatus.active,
        isPrio: false,
        goal: null,
      },
    ],
    tasks: [
      {
        name: "Outline chapter 3",
        repeating: "-------",
        count: 1,
        checked: 0,
        scheduledAt: null,
      },
      {
        name: "Read for 20 minutes",
        repeating: "-------",
        count: 1,
        checked: 0,
        scheduledAt: today,
      },
      {
        name: "Morning walk",
        repeating: "xoxoxox",
        count: 3,
        checked: 1,
        scheduledAt: null,
      },
      {
        name: "Inbox zero (personal)",
        repeating: "-------",
        count: 1,
        checked: 0,
        scheduledAt: nextWeek,
      },
    ],
    identities: [
      {
        iam: "a writer who shows up",
        because: "daily pages compound into a book",
        when: "I protect a morning block",
      },
    ],
    dreams: [],
  };
}