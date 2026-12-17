import { ProjectStatus } from "@/generated/prisma/enums";
import { GENERAL_TASKS_PROJECT_NAME } from "@/lib/general-tasks-project";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { connection } from "next/server";

export async function DefineNextStepsCard() {
  await connection();
  const user = await requireUser();
  const projects = await prisma.project.findMany({
    where: {
      userId: user.id,
      status: ProjectStatus.active,
      nextTaskId: null,
      NOT: { name: GENERAL_TASKS_PROJECT_NAME },
    },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  if (projects.length === 0) return null;

  return (
    <section className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">
        Define next steps for
      </h2>
      <ul className="mt-3">
        {projects.map((project) => (
          <li
            key={project.id}
            className="border-b border-black/10 py-2.5 last:border-0 dark:border-white/10"
          >
            <Link
              href={`/projects/${project.id}`}
              prefetch={false}
              className="text-sm font-medium hover:underline"
            >
              {project.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}