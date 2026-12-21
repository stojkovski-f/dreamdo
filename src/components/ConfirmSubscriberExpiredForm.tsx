"use client";

import { resendSubscriberConfirmationAction } from "@/app/confirm-subscriber/actions";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const cardClass =
  "w-full max-w-lg rounded-xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-900";

const inputClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-zinc-950";

export function ConfirmSubscriberExpiredForm() {
  const searchParams = useSearchParams();
  const resent = searchParams.get("resent") === "1";
  const unknown = searchParams.get("unknown") === "1";
  const error = searchParams.get("error");

  const errorMessage =
    error === "invalid_email"
      ? "Enter a valid email address."
      : error === "send"
        ? "We could not send the email. Try again later."
        : null;

  if (unknown) {
    return (
      <div className={cardClass}>
        <h1 className="text-xl font-semibold tracking-tight">Link expired</h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          Your link has expired.
        </p>
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
          You are not on the subscribers list yet.{" "}
          <Link
            href="/signup"
            className="font-medium text-foreground underline underline-offset-2"
          >
            Subscribe here
          </Link>
          .
        </p>
        <Link
          href="/"
          className="mt-8 inline-block text-sm text-zinc-500 hover:text-foreground"
        >
          ← Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className={cardClass}>
      <h1 className="text-xl font-semibold tracking-tight">Link expired</h1>
      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
        Your link has expired.
      </p>

      {resent ? (
        <p
          className="mt-6 text-sm text-emerald-700 dark:text-emerald-400"
          role="status"
        >
          Awesome! Check your email, we&apos;ll send you a new confirmation link
          in just a few moments.
        </p>
      ) : (
        <form action={resendSubscriberConfirmationAction} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              defaultValue={searchParams.get("email") ?? ""}
              className={inputClass}
            />
          </div>
          {errorMessage ? (
            <p className="text-sm text-red-600 dark:text-red-400" role="alert">
              {errorMessage}
            </p>
          ) : null}
          <button
            type="submit"
            className="w-full rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background hover:opacity-90"
          >
            Request a new confirmation link
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-zinc-500">
        Not subscribed yet?{" "}
        <Link href="/signup" className="font-medium text-foreground hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}