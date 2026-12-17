"use server";

import { requireUserForAction } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

function readIdentityStatementForm(formData: FormData) {
  const iam = String(formData.get("iam") ?? "").trim();
  const because = String(formData.get("because") ?? "").trim();
  const whenRaw = String(formData.get("when") ?? "").trim();
  const when = whenRaw.length > 0 ? whenRaw : null;

  if (!iam || !because) {
    throw new Error("I am and because are required.");
  }

  return { iam, because, when };
}

export async function createIdentityStatement(formData: FormData) {
  const user = await requireUserForAction();
  const data = readIdentityStatementForm(formData);
  await prisma.identityStatement.create({ data: { ...data, userId: user.id } });
  revalidatePath("/identity");
}