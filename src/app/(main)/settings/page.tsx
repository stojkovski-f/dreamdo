import { ChangePasswordForm } from "@/components/ChangePasswordForm";
import { UserKind } from "@/generated/prisma/enums";
import { requireUser } from "@/lib/auth/require-user";
import { connection } from "next/server";
import { Suspense } from "react";

async function SettingsContent() {
  await connection();
  const user = await requireUser();
  const isDemo = user.kind === UserKind.demo;

  return (
    <>
      <h1 className="text-base font-semibold tracking-tight">Settings</h1>
      <p className="mt-1 text-sm text-zinc-500">{user.email}</p>

      <div className="mt-10">
        {isDemo ? (
          <p className="text-sm text-zinc-500">
            Password change is not available for demo accounts. Log in with a
            member account to manage your password.
          </p>
        ) : (
          <ChangePasswordForm />
        )}
      </div>
    </>
  );
}

export default function SettingsPage() {
  return (
    <div className="min-w-0 px-8 pt-10 pb-16">
      <Suspense
        fallback={<p className="text-sm text-zinc-400">Loading settings…</p>}
      >
        <SettingsContent />
      </Suspense>
    </div>
  );
}