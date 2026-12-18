"use server";

import { requireUserForAction } from "@/lib/auth/require-user";
import {
  timeBlockFromPrisma,
  timeBlockToPrismaData,
  type TimeBlockRecord,
} from "@/lib/time-block";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
async function assertTimeBlockAccess(id: string, userId: string) {
  const row = await prisma.timeBlock.findFirst({
    where: { id, userId },
    select: { id: true },
  });
  if (!row) throw new Error("Time block not found");
}

export async function createTimeBlockAction(
  payload: Omit<TimeBlockRecord, "id">,
): Promise<string> {
  const user = await requireUserForAction();
  const created = await prisma.timeBlock.create({
    data: {
      userId: user.id,
      ...timeBlockToPrismaData(payload),
    },
    select: { id: true },
  });
  revalidatePath("/week");
  revalidatePath("/home");
  return created.id;
}

export async function updateTimeBlockAction(
  id: string,
  patch: Partial<TimeBlockRecord>,
) {
  const user = await requireUserForAction();
  await assertTimeBlockAccess(id, user.id);

  const existing = await prisma.timeBlock.findUniqueOrThrow({
    where: { id },
  });
  const merged = timeBlockFromPrisma(existing);
  const next: TimeBlockRecord = {
    ...merged,
    ...patch,
    id,
  };

  await prisma.timeBlock.update({
    where: { id },
    data: timeBlockToPrismaData(next),
  });
  revalidatePath("/week");
  revalidatePath("/home");
}

export async function deleteTimeBlockAction(id: string) {
  const user = await requireUserForAction();
  await assertTimeBlockAccess(id, user.id);
  await prisma.timeBlock.delete({ where: { id } });
  revalidatePath("/week");
  revalidatePath("/home");
}