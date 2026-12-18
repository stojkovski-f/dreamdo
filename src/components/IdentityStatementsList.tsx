import { IdentityStatementsListTable } from "@/components/IdentityStatementsListTable";
import type { IdentityStatementRow } from "@/components/IdentityStatementFormDialog";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/prisma";
import { connection } from "next/server";

export async function IdentityStatementsList() {
  await connection();
  const user = await requireUser();
  const statements = await prisma.identityStatement.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  if (statements.length === 0) {
    return (
      <p className="mt-4 text-sm text-zinc-500">No identity statements yet.</p>
    );
  }

  const rows: IdentityStatementRow[] = statements.map((statement) => ({
    id: statement.id,
    iam: statement.iam,
    because: statement.because,
    when: statement.when,
  }));

  return <IdentityStatementsListTable statements={rows} />;
}