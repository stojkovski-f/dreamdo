import { ProjectStatus } from "@/generated/prisma/enums";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { connection } from "next/server";

export async function CompletedProjectsCard() {
  await connection();
  const user = await requireUser();
  const projects = await prisma.project.findMany({
    where: { userId: user.id, status: ProjectStatus.done },
    orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
    select: { id: true, name: true },
  });

  return (
    <section className="min-w-0 rounded-lg border border-black/20 bg-white p-4 dark:border-white/10 dark:bg-zinc-900">
      <h2 className="text-base font-semibold tracking-tight">
        Completed projects
      </h2>
      {projects.length === 0 ? (
        <p className="mt-3 text-sm text-zinc-500">No completed projects yet.</p>
      ) : (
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
      )}
    </section>
  );
}