"use server";

import { assertUserFeelingAccess } from "@/lib/auth/ownership";
import { requireUserForAction } from "@/lib/auth/require-user";
import { FEELING_EMOJI_OPTIONS } from "@/lib/feeling-emoji-options";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";

function readUserFeelingForm(formData: FormData) {
  const name = String(formData.get("name") ?? "")
    .trim()
    .toLowerCase();
  const emoji = String(formData.get("emoji") ?? "").trim();

  if (!name) {
    throw new Error("Name is required.");
  }
  if (!emoji || !FEELING_EMOJI_OPTIONS.includes(emoji)) {
    throw new Error("Pick an emoji from the list.");
  }

  return { name, emoji };
}

export async function createUserFeeling(formData: FormData) {
  const user = await requireUserForAction();
  const { name, emoji } = readUserFeelingForm(formData);

  const maxSort = await prisma.userFeeling.aggregate({
    where: { userId: user.id },
    _max: { sortOrder: true },
  });
  const sortOrder = (maxSort._max.sortOrder ?? -1) + 1;

  try {
    await prisma.userFeeling.create({
      data: {
        userId: user.id,
        name,
        emoji,
        sortOrder,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new Error("You already have a feeling with that name.");
    }
    throw error;
  }

  revalidatePath("/feelings");
}

export async function deleteUserFeeling(id: string) {
  const user = await requireUserForAction();
  await assertUserFeelingAccess(id, user.id);
  await prisma.userFeeling.delete({ where: { id } });
  revalidatePath("/feelings");
}