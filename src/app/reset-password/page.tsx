"use client";

import { resetPasswordAction } from "@/app/reset-password/actions";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const inputClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-zinc-950";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const error = searchParams.get("error");

  const errorMessage =
    error === "invalid"
      ? "This reset link is invalid or has expired. Request a new one."
      : error === "missing"
        ? "Enter and confirm your new password."
        : error === "short"
          ? "Password must be at least 8 characters."
          : error === "mismatch"
            ? "Passwords do not match."
            : null;

  if (!token && error !== "invalid") {
    return (
      <div className="w-full max-w-sm rounded-xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-900">
        <h1 className="text-xl font-semibold tracking-tight">Reset password</h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          Use the link from your email to reset your password.
        </p>
        <Link
          href="/forgot-password"
          className="mt-6 inline-block text-sm font-medium text-foreground hover:underline"
        >
          Request a reset link
        </Link>
      </div>
    );
  }

  if (error === "invalid" && !token) {
    return (
      <div className="w-full max-w-sm rounded-xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-900">
        <h1 className="text-xl font-semibold tracking-tight">Link expired</h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          {errorMessage}
        </p>
        <Link
          href="/forgot-password"
          className="mt-6 inline-block text-sm font-medium text-foreground hover:underline"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm rounded-xl border border-black/10 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <h1 className="text-xl font-semibold tracking-tight">Choose a new password</h1>
      <p className="mt-1 text-sm text-zinc-500">Must be at least 8 characters.</p>

      <form action={resetPasswordAction} className="mt-6 space-y-4">
        <input type="hidden" name="token" value={token} />
        <div>
          <label
            htmlFor="newPassword"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            New password
          </label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            className={inputClass}
          />
        </div>
        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Confirm password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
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
          Update password
        </button>
      </form>
    </div>
  );
}