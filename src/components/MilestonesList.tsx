import {
  MilestonesListTable,
  type MilestoneListRow,
} from "@/components/MilestonesListTable";
import { loadFeelingOptions } from "@/lib/feeling-options";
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
      },
      orderBy: { createdAt: "desc" },
    }),
    loadFeelingOptions(),
    loadIdentityStatementOptions(user.id),
  ]);

  if (milestones.length === 0) {
    return (
      <p className="mt-4 text-sm text-zinc-500">No milestones yet.</p>
    );
  }

  const rows: MilestoneListRow[] = milestones.map((milestone) => ({
    id: milestone.id,
    title: milestone.title,
    description: milestone.description,
    isAchievement: milestone.isAchievement,
    feelingId: milestone.feeling?.id ?? null,
    feelingEmoji: milestone.feeling?.emoji ?? null,
    feelingName: milestone.feeling?.name ?? null,
    identityStatementId: milestone.identityStatementId,
    projectId: milestone.project.id,
    projectName: milestone.project.name,
  }));

  return (
    <MilestonesListTable
      milestones={rows}
      feelings={feelings}
      identityStatements={identityStatements}
    />
  );
}