import { IdentityStatementsListTable } from "@/components/IdentityStatementsListTable";
import type { IdentityStatementRow } from "@/components/IdentityStatementFormDialog";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

export async function IdentityStatementsList() {
  await connection();
  const user = await requireUser();
  const [statements, milestoneCounts] = await Promise.all([
    prisma.identityStatement.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.milestone.groupBy({
      by: ["identityStatementId"],
      where: {
        identityStatementId: { not: null },
        project: { userId: user.id },
      },
      _count: { _all: true },
    }),
  ]);

  if (statements.length === 0) {
    return (
      <p className="mt-4 text-sm text-zinc-500">No identity statements yet.</p>
    );
  }

  const usesByIdentity = new Map<string, number>();
  for (const row of milestoneCounts) {
    if (row.identityStatementId) {
      usesByIdentity.set(row.identityStatementId, row._count._all);
    }
  }

  const rows: IdentityStatementRow[] = statements.map((statement) => ({
    id: statement.id,
    iam: statement.iam,
    because: statement.because,
    when: statement.when,
    milestoneUseCount: usesByIdentity.get(statement.id) ?? 0,
  }));

  return <IdentityStatementsListTable statements={rows} />;
}