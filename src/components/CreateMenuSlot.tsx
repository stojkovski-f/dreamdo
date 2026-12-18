import { CreateMenu } from "@/components/CreateMenu";
import { requireUser } from "@/lib/auth/require-user";
import { ensureGeneralTasksProject } from "@/lib/general-tasks-project";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

export async function CreateMenuSlot() {
  await connection();
  const user = await requireUser();
  const general = await ensureGeneralTasksProject(user.id);
  const projects = await prisma.project.findMany({
    where: { userId: user.id },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const sorted = [...projects].sort((a, b) => {
    if (a.id === general.id) return -1;
    if (b.id === general.id) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <CreateMenu projects={sorted} defaultProjectId={general.id} />
  );
}