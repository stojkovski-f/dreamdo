"use server";

import { assertIdentityStatementAccess } from "@/lib/auth/ownership";
import { requireUserForAction } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

function readIdentityStatementForm(formData: FormData) {
  const iam = String(formData.get("iam") ?? "").trim();
  const becauseRaw = String(formData.get("because") ?? "").trim();
  const because = becauseRaw.length > 0 ? becauseRaw : null;
  const whenRaw = String(formData.get("when") ?? "").trim();
  const when = whenRaw.length > 0 ? whenRaw : null;

  if (!iam) {
    throw new Error("I am is required.");
  }

  return { iam, because, when };
}

export async function createIdentityStatement(formData: FormData) {
  const user = await requireUserForAction();
  const data = readIdentityStatementForm(formData);
  await prisma.identityStatement.create({ data: { ...data, userId: user.id } });
  revalidatePath("/identity");
  revalidatePath("/milestones");
  revalidatePath("/", "layout");
}

export async function updateIdentityStatement(id: string, formData: FormData) {
  const user = await requireUserForAction();
  await assertIdentityStatementAccess(id, user.id);
  const data = readIdentityStatementForm(formData);
  await prisma.identityStatement.update({ where: { id }, data });
  revalidatePath("/identity");
  revalidatePath("/milestones");
  revalidatePath("/", "layout");
}

export async function deleteIdentityStatement(id: string) {
  const user = await requireUserForAction();
  await assertIdentityStatementAccess(id, user.id);
  await prisma.identityStatement.delete({ where: { id } });
  revalidatePath("/identity");
  revalidatePath("/milestones");
  revalidatePath("/", "layout");
}