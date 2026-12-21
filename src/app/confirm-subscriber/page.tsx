import { ConfirmSubscriberExpiredForm } from "@/components/ConfirmSubscriberExpiredForm";
import { ConfirmSubscriberSuccess } from "@/components/ConfirmSubscriberSuccess";
import { confirmReleaseSubscriberByToken } from "@/lib/confirm-release-subscriber";
import { redirect } from "next/navigation";
import { Suspense } from "react";

type PageProps = {
  searchParams: Promise<{
    token?: string;
    expired?: string;
    already_confirmed?: string;
    resent?: string;
    unknown?: string;
    error?: string;
    email?: string;
  }>;
};

export default async function ConfirmSubscriberPage({ searchParams }: PageProps) {
  const params = await searchParams;

  if (params.already_confirmed === "1") {
    return <ConfirmSubscriberSuccess />;
  }

  if (params.token) {
    const result = await confirmReleaseSubscriberByToken(params.token);
    if (result === "success") {
      return <ConfirmSubscriberSuccess />;
    }
    redirect("/confirm-subscriber?expired=1");
  }

  if (params.expired === "1") {
    return (
      <Suspense
        fallback={
          <p className="text-sm text-zinc-400">Loading…</p>
        }
      >
        <ConfirmSubscriberExpiredForm />
      </Suspense>
    );
  }

  redirect("/confirm-subscriber?expired=1");
}