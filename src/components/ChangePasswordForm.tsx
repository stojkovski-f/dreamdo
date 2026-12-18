"use client";

import {
  changePasswordAction,
  verifyCurrentPasswordAction,
} from "@/app/(main)/settings/actions";
import { useState, useTransition } from "react";

const inputClass =
  "mt-1 w-full max-w-sm rounded-md border border-black/15 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-zinc-950";

export function ChangePasswordForm() {
  const [unlocked, setUnlocked] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [verifyPending, startVerify] = useTransition();
  const [savePending, startSave] = useTransition();

  function onVerify() {
    setError(null);
    setSuccess(false);
    startVerify(async () => {
      const result = await verifyCurrentPasswordAction(currentPassword);
      if (!result.ok) {
        setError(result.error ?? "Could not verify password.");
        setUnlocked(false);
        return;
      }
      setUnlocked(true);
    });
  }

  function onSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);
    const formData = new FormData();
    formData.set("currentPassword", currentPassword);
    formData.set("newPassword", newPassword);
    formData.set("confirmPassword", confirmPassword);
    startSave(async () => {
      const result = await changePasswordAction(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setSuccess(true);
      setUnlocked(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    });
  }

  return (
    <div className="max-w-lg">
      <h2 className="text-sm font-semibold text-foreground">Password</h2>
      <p className="mt-1 text-sm text-zinc-500">
        Enter your current password first, then set a new one.
      </p>

      {success ? (
        <p
          className="mt-4 text-sm text-green-700 dark:text-green-400"
          role="status"
        >
          Password updated.
        </p>
      ) : null}

      {error ? (
        <p className="mt-4 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="settings-current-password"
            className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Current password
          </label>
          <input
            id="settings-current-password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => {
              setCurrentPassword(event.target.value);
              if (unlocked) setUnlocked(false);
            }}
            className={inputClass}
          />
        </div>

        {!unlocked ? (
          <button
            type="button"
            disabled={verifyPending || !currentPassword}
            onClick={onVerify}
            className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
          >
            {verifyPending ? "Checking…" : "Continue"}
          </button>
        ) : (
          <form onSubmit={onSave} className="space-y-4">
            <div>
              <label
                htmlFor="settings-new-password"
                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                New password
              </label>
              <input
                id="settings-new-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label
                htmlFor="settings-confirm-password"
                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                Confirm new password
              </label>
              <input
                id="settings-confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={savePending}
              className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-50"
            >
              {savePending ? "Saving…" : "Save password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}