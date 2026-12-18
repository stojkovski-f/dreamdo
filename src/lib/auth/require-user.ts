import { UserKind } from "@/generated/prisma/enums";
import { getSessionUserId } from "@/lib/auth/session";
import { cleanupDemoSessionForMember } from "@/lib/cleanup-demo-leak";
import { resolveDemoUserIdForCleanup } from "@/lib/demo-user-cookie";
import { deleteOrphanedTasks, ensureActiveDemoUser } from "@/lib/demo-session";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  kind: UserKind;
  expiresAt: string | null;
};

async function loadUser(userId: string): Promise<SessionUser | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      kind: true,
      expiresAt: true,
    },
  });
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    kind: user.kind,
    expiresAt: user.expiresAt ? user.expiresAt.toISOString() : null,
  };
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;

  if (await ensureActiveDemoUser(userId)) {
    redirect("/");
  }

  return loadUser(userId);
}

export async function requireUser(): Promise<SessionUser> {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  if (await ensureActiveDemoUser(userId)) {
    redirect("/");
  }

  const user = await loadUser(userId);
  if (!user) redirect("/login");

  await deleteOrphanedTasks();
  if (user.kind === UserKind.member) {
    const demoUserId = await resolveDemoUserIdForCleanup(null);
    if (demoUserId) {
      await cleanupDemoSessionForMember(user.id, demoUserId);
    }
  }

  return user;
}

export async function requireUserForAction(): Promise<SessionUser> {
  const userId = await getSessionUserId();
  if (!userId) {
    throw new Error("Not authenticated");
  }

  if (await ensureActiveDemoUser(userId)) {
    redirect("/");
  }

  const user = await loadUser(userId);
  if (!user) {
    throw new Error("Not authenticated");
  }

  await deleteOrphanedTasks();
  if (user.kind === UserKind.member) {
    const demoUserId = await resolveDemoUserIdForCleanup(null);
    if (demoUserId) {
      await cleanupDemoSessionForMember(user.id, demoUserId);
    }
  }

  return user;
}

export async function getProjectForUser(projectId: string, userId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId },
  });
  if (!project) notFound();
  return project;
}