import { DreamsListTable, type DreamListRow } from "@/components/DreamsListTable";
import { ensureGeneralTasksProject } from "@/lib/general-tasks-project";
import { loadMilestoneFeelingOptions } from "@/lib/feeling-options";
import { loadIdentityStatementOptions } from "@/lib/identity-options";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

export async function DreamsList() {
  await connection();
  const user = await requireUser();
  const [dreams, projects, feelings, identityStatements] = await Promise.all([
    prisma.dream.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.project.findMany({
      where: { userId: user.id },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    loadMilestoneFeelingOptions(user.id),
    loadIdentityStatementOptions(user.id),
  ]);

  if (dreams.length === 0) {
    return <p className="mt-4 text-sm text-zinc-500">No dreams yet.</p>;
  }

  let projectOptions = projects;
  if (projectOptions.length === 0) {
    const general = await ensureGeneralTasksProject(user.id);
    projectOptions = [{ id: general.id, name: general.name }];
  }

  const rows: DreamListRow[] = dreams.map((dream) => ({
    id: dream.id,
    description: dream.description,
  }));

  return (
    <DreamsListTable
      dreams={rows}
      projects={projectOptions}
      feelings={feelings}
      identityStatements={identityStatements}
    />
  );
}