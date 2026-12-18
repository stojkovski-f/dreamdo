"use server";

import { assertDreamAccess } from "@/lib/auth/ownership";
import { requireUserForAction } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

function readDreamForm(formData: FormData) {
  const description = String(formData.get("description") ?? "").trim();

  if (!description) {
    throw new Error("Description is required.");
  }

  return { description };
}

export async function createDream(formData: FormData) {
  const user = await requireUserForAction();
  const data = readDreamForm(formData);
  await prisma.dream.create({ data: { ...data, userId: user.id } });
  revalidatePath("/dreams");
}

export async function updateDream(id: string, description: string) {
  const user = await requireUserForAction();
  const trimmed = description.trim();
  if (!trimmed) {
    throw new Error("Description is required.");
  }
  await assertDreamAccess(id, user.id);
  await prisma.dream.update({
    where: { id },
    data: { description: trimmed },
  });
  revalidatePath("/dreams");
}

export async function deleteDream(id: string) {
  const user = await requireUserForAction();
  await assertDreamAccess(id, user.id);
  await prisma.dream.delete({ where: { id } });
  revalidatePath("/dreams");
}