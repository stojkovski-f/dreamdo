"use server";

import { assertIdeaAccess } from "@/lib/auth/ownership";
import { requireUserForAction } from "@/lib/auth/require-user";
import {
  IDEA_PLACEHOLDER,
  IDEA_TITLE_DEFAULT,
  normalizeIdeaTitle,
} from "@/lib/idea-placeholder";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createIdea() {
  const user = await requireUserForAction();
  const idea = await prisma.idea.create({
    data: {
      userId: user.id,
      title: IDEA_TITLE_DEFAULT,
      body: IDEA_PLACEHOLDER,
    },
    select: { id: true },
  });
  revalidatePath("/ideas");
  return idea.id;
}

export async function updateIdea(
  id: string,
  payload: { title: string; body: string },
) {
  const user = await requireUserForAction();
  await assertIdeaAccess(id, user.id);
  await prisma.idea.update({
    where: { id },
    data: {
      title: normalizeIdeaTitle(payload.title),
      body: payload.body.trim() || IDEA_PLACEHOLDER,
    },
  });
  revalidatePath("/ideas");
}