import { IdentityStatementText } from "@/components/IdentityStatementText";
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

  return (
    <ul className="mt-4 max-w-2xl">
      {statements.map((statement) => (
        <li
          key={statement.id}
          className="border-b border-black/10 py-3 text-sm dark:border-white/10"
        >
          <IdentityStatementText
            iam={statement.iam}
            because={statement.because}
            when={statement.when}
          />
        </li>
      ))}
    </ul>
  );
}