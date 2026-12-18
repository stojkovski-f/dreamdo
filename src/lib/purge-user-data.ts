import { UserKind } from "@/generated/prisma/enums";
import {
  buildDemoSeedFingerprints,
  type DemoTaskFingerprint,
  type DemoUserFingerprints,
} from "@/lib/demo-fingerprints";
import { GENERAL_TASKS_PROJECT_NAME } from "@/lib/general-tasks-project";
import { prisma } from "@/lib/prisma";

function taskLeakWhere(memberId: string, task: DemoTaskFingerprint) {
  const base = {
    userId: memberId,
    name: task.name,
    repeating: task.repeating,
    count: task.count,
    checked: task.checked,
  };
  if (task.repeating === "-------") {
    return { ...base, scheduledAt: task.scheduledAt };
  }
  return base;
}

async function removeMemberCopiesFromFingerprints(
  memberId: string,
  fingerprints: DemoUserFingerprints,
) {
  for (const task of fingerprints.tasks) {
    await prisma.task.deleteMany({
      where: taskLeakWhere(memberId, task),
    });
  }

  for (const project of fingerprints.projects) {
    if (project.name === GENERAL_TASKS_PROJECT_NAME) continue;
    await prisma.project.deleteMany({
      where: {
        userId: memberId,
        name: project.name,
        goal: project.goal,
        description: project.description,
        status: project.status,
        isPrio: project.isPrio,
      },
    });
  }

  for (const statement of fingerprints.identities) {
    await prisma.identityStatement.deleteMany({
      where: {
        userId: memberId,
        iam: statement.iam,
        because: statement.because,
        when: statement.when,
      },
    });
  }

  for (const dream of fingerprints.dreams) {
    await prisma.dream.deleteMany({
      where: {
        userId: memberId,
        description: dream.description,
      },
    });
  }
}

/**
 * Removes a user and all owned data (projects, tasks, dreams, identity, feelings).
 * Default: demo users only.
 */
export async function purgeUserData(
  userId: string,
  opts?: { allowMember?: boolean },
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { kind: true },
  });
  if (!user) return;
  if (user.kind === UserKind.member && !opts?.allowMember) return;

  await prisma.project.updateMany({
    where: { userId },
    data: { nextTaskId: null },
  });

  await prisma.user.delete({ where: { id: userId } });
}

/**
 * Deletes member-owned rows that match demo-user seed data (same fields as demo rows).
 * Run before {@link purgeUserData} on the demo user so fingerprints still exist.
 */
export async function removeMemberCopiesOfDemoUserData(
  memberId: string,
  demoUserId: string,
) {
  if (memberId === demoUserId) return;

  const demoUser = await prisma.user.findUnique({
    where: { id: demoUserId },
    select: { kind: true },
  });
  if (!demoUser || demoUser.kind !== UserKind.demo) return;

  const member = await prisma.user.findUnique({
    where: { id: memberId },
    select: { kind: true },
  });
  if (!member || member.kind !== UserKind.member) return;

  const [demoProjects, demoTasks, demoIdentities, demoDreams] =
    await Promise.all([
      prisma.project.findMany({ where: { userId: demoUserId } }),
      prisma.task.findMany({ where: { userId: demoUserId } }),
      prisma.identityStatement.findMany({ where: { userId: demoUserId } }),
      prisma.dream.findMany({ where: { userId: demoUserId } }),
    ]);

  await removeMemberCopiesFromFingerprints(memberId, {
    projects: demoProjects,
    tasks: demoTasks,
    identities: demoIdentities,
    dreams: demoDreams,
  });
}

/** When the demo user row is already gone, match the seeded demo fingerprint. */
export async function removeMemberCopiesOfDemoSeedTemplate(memberId: string) {
  const member = await prisma.user.findUnique({
    where: { id: memberId },
    select: { kind: true },
  });
  if (!member || member.kind !== UserKind.member) return;

  await removeMemberCopiesFromFingerprints(
    memberId,
    buildDemoSeedFingerprints(),
  );
}

/** Demo session ended or expired — scrub leaks on a member account if we know both ids. */
export async function finalizeDemoForMember(
  memberId: string,
  demoUserId: string,
) {
  await removeMemberCopiesOfDemoUserData(memberId, demoUserId);
  await purgeUserData(demoUserId);
}