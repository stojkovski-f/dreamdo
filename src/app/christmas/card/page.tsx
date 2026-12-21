import { ChristmasCardExperience } from "@/components/christmas/ChristmasCardExperience";
import { isChristmasGreetingEnabled } from "@/lib/christmas-greeting/constants";
import { verifyChristmasGreetingToken } from "@/lib/christmas-greeting/token";
import Link from "next/link";
import { redirect } from "next/navigation";

type PageProps = {
  searchParams: Promise<{ g?: string }>;
};

export default async function ChristmasCardPage({ searchParams }: PageProps) {
  if (!isChristmasGreetingEnabled()) {
    redirect("/?landing=1");
  }

  const { g } = await searchParams;

  if (!g) {
    return <ChristmasCardInvalid reason="missing" />;
  }

  const payload = verifyChristmasGreetingToken(g);
  if (!payload) {
    return <ChristmasCardInvalid reason="invalid" />;
  }

  return (
    <ChristmasCardExperience
      toName={payload.toName}
      fromName={payload.fromName}
      message={payload.message}
    />
  );
}

function ChristmasCardInvalid({ reason }: { reason: "missing" | "invalid" }) {
  const text =
    reason === "missing"
      ? "This link is missing a greeting."
      : "This greeting link is invalid or has expired.";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{text}</p>
      <Link
        href="/christmas/send"
        className="mt-4 text-sm font-medium text-foreground hover:underline"
      >
        Send a new greeting
      </Link>
    </div>
  );
}