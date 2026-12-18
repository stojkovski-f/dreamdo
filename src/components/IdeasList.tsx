import { IdeasBoard, type IdeaListItem } from "@/components/IdeasBoard";
import { requireUser } from "@/lib/auth/require-user";
import { formatIdeaCreatedDate } from "@/lib/idea-placeholder";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

export async function IdeasList({
  autoCreateNew = false,
}: {
  autoCreateNew?: boolean;
}) {
  await connection();
  const user = await requireUser();
  const ideas = await prisma.idea.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, body: true, createdAt: true },
  });

  const items: IdeaListItem[] = ideas.map((idea) => ({
    id: idea.id,
    title: idea.title,
    body: idea.body,
    createdAt: formatIdeaCreatedDate(idea.createdAt),
  }));

  return <IdeasBoard ideas={items} autoCreateNew={autoCreateNew} />;
}