import {
  MilestonesListTable,
  type MilestoneListRow,
} from "@/components/MilestonesListTable";
import {
  loadMilestoneFeelingOptions,
  milestoneFeelingFormValue,
  resolveMilestoneFeelingDisplay,
} from "@/lib/feeling-options";
import { loadIdentityStatementOptions } from "@/lib/identity-options";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

export async function MilestonesList() {
  await connection();
  const user = await requireUser();
  const [milestones, feelings, identityStatements] = await Promise.all([
    prisma.milestone.findMany({
      where: { project: { userId: user.id } },
      include: {
        project: { select: { id: true, name: true } },
        feeling: { select: { id: true, emoji: true, name: true } },
        userFeeling: { select: { id: true, emoji: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    loadMilestoneFeelingOptions(user.id),
    loadIdentityStatementOptions(user.id),
  ]);

  if (milestones.length === 0) {
    return (
      <p className="mt-4 text-sm text-zinc-500">No milestones yet.</p>
    );
  }

  const rows: MilestoneListRow[] = milestones.map((milestone) => {
    const display = resolveMilestoneFeelingDisplay(milestone);
    return {
      id: milestone.id,
      title: milestone.title,
      description: milestone.description,
      isAchievement: milestone.isAchievement,
      feelingValue: milestoneFeelingFormValue(milestone),
      feelingEmoji: display?.emoji ?? null,
      feelingName: display?.name ?? null,
      identityStatementId: milestone.identityStatementId,
      projectId: milestone.project.id,
      projectName: milestone.project.name,
    };
  });

  return (
    <MilestonesListTable
      milestones={rows}
      feelings={feelings}
      identityStatements={identityStatements}
    />
  );
}