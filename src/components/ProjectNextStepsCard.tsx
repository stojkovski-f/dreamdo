import { ProjectStatus } from "@/generated/prisma/enums";
import { GENERAL_TASKS_PROJECT_NAME } from "@/lib/general-tasks-project";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { connection } from "next/server";

export async function ProjectNextStepsCard() {
  await connection();
  const user = await requireUser();
  const projects = await prisma.project.findMany({
    where: {
      userId: user.id,
      status: ProjectStatus.active,
      NOT: { name: GENERAL_TASKS_PROJECT_NAME },
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      nextTask: { select: { name: true } },
    },
  });

  return (
    <section className="min-w-0 rounded-xl border border-black/20 bg-transparent p-4 dark:border-white">
      <h2 className="text-base font-semibold tracking-tight">
        Project Next Steps
      </h2>
      {projects.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">No active projects.</p>
      ) : (
        <ul className="mt-3">
          {projects.map((project) => (
            <li
              key={project.id}
              className="border-b border-black/10 py-3 last:border-0 dark:border-white/10"
            >
              <Link
                href={`/projects/${project.id}`}
                prefetch={false}
                className="block hover:opacity-80"
              >
                <p className="text-sm font-medium text-foreground">
                  {project.name}
                </p>
                <p className="mt-0.5 text-sm text-zinc-500">
                  {project.nextTask?.name ??
                    "Define next step for this project."}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}