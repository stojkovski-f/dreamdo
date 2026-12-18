import { formatIdentityStatement } from "@/lib/format-identity-statement";
import { prisma } from "@/lib/prisma";

export type IdentityStatementOption = {
  id: string;
  label: string;
};

export async function loadIdentityStatementOptions(
  userId: string,
): Promise<IdentityStatementOption[]> {
  const statements = await prisma.identityStatement.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { id: true, iam: true, because: true, when: true },
  });

  return statements.map((statement) => ({
    id: statement.id,
    label: formatIdentityStatement(statement),
  }));
}