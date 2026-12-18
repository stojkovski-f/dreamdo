"use client";

import { requestPasswordResetAction } from "@/app/forgot-password/actions";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const inputClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-zinc-950";

export default function ForgotPasswordPage() {
  const searchParams = useSearchParams();
  const sent = searchParams.get("sent") === "1";
  const error = searchParams.get("error");

  const errorMessage =
    error === "missing"
      ? "Enter your email address."
      : error === "send"
        ? "We could not send the email. Try again later or contact support."
        : null;

  if (sent) {
    return (
      <div className="w-full max-w-sm rounded-xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-900">
        <h1 className="text-xl font-semibold tracking-tight">Check your email</h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          If an account exists for that address, we sent a password reset link.
          It expires in one hour.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block text-sm font-medium text-foreground hover:underline"
        >
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm rounded-xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <h1 className="text-xl font-semibold tracking-tight">Forgot password</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Enter your email and we&apos;ll send you a reset link.
      </p>

      <form action={requestPasswordResetAction} className="mt-6 space-y-4">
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
          Send reset link
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-500">
        <Link href="/login" className="font-medium text-foreground hover:underline">
          Back to log in
        </Link>
      </p>
    </div>
  );
}