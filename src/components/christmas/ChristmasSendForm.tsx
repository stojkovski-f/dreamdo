"use client";

import { sendChristmasGreetingAction } from "@/app/christmas/actions";
import { formatChristmasGreetingMessage } from "@/lib/christmas-greeting/format-message";
import {
  CHRISTMAS_MESSAGE_PRESETS,
  getPresetById,
} from "@/lib/christmas-greeting/presets";
import { ChristmasSantaSticker } from "@/components/christmas/ChristmasSantaSticker";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

const formCardClass =
  "relative w-full max-w-lg overflow-visible rounded-xl border border-red-900/20 bg-white p-8 pr-14 shadow-sm dark:border-red-400/20 dark:bg-zinc-900 sm:pr-16";

const defaultPresetId = CHRISTMAS_MESSAGE_PRESETS[0]?.id ?? "";

const inputClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-zinc-950";

const previewTextareaClass = `${inputClass} resize-none bg-zinc-50 text-zinc-600 dark:bg-zinc-900/80 dark:text-zinc-400`;

function errorMessage(code: string | null) {
  switch (code) {
    case "names":
      return "Please enter both names.";
    case "invalid_email":
      return "Enter a valid recipient email.";
    case "custom_empty":
      return "Write a custom message or pick a preset.";
    case "custom_long":
      return "Custom message is too long (200 characters max).";
    case "preset":
      return "Choose a preset message.";
    case "send":
      return "We could not send the email. Try again later.";
    case "email_not_configured":
      return "Email is not configured on this server.";
    default:
      return null;
  }
}

export function ChristmasSendForm() {
  const searchParams = useSearchParams();
  const sent = searchParams.get("sent") === "1";
  const error = errorMessage(searchParams.get("error"));
  const [messageKind, setMessageKind] = useState<"preset" | "custom">(
    "preset",
  );
  const [presetId, setPresetId] = useState(defaultPresetId);
  const [fromName, setFromName] = useState("");
  const [toName, setToName] = useState("");
  const [customMessage, setCustomMessage] = useState("");

  const messageExtra = useMemo(() => {
    if (messageKind === "custom") return customMessage;
    return getPresetById(presetId)?.body ?? "";
  }, [messageKind, presetId, customMessage]);

  const greetingPreview = useMemo(() => {
    const to = toName.trim() || "…";
    const from = fromName.trim() || "…";
    return formatChristmasGreetingMessage(to, from, messageExtra);
  }, [toName, fromName, messageExtra]);

  if (sent) {
    return (
      <div className={formCardClass}>
        <ChristmasSantaSticker />
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-red-800 dark:text-red-300">
          Sent
        </p>
        <h1 className="mt-2 text-xl font-semibold tracking-tight">
          Your greeting is on its way
        </h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          We emailed a link to open the animated Christmas card. It expires
          after the holidays.
        </p>
        <Link
          href="/christmas/send"
          className="mt-6 inline-block text-sm font-medium text-foreground hover:underline"
        >
          Send another
        </Link>
      </div>
    );
  }

  return (
    <div className={formCardClass}>
      <ChristmasSantaSticker />
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-red-800 dark:text-red-300">
        Holiday special
      </p>
      <h1 className="mt-2 text-xl font-semibold tracking-tight">
        Send a Christmas greeting
      </h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Free, festive, and personal — we email your recipient a link to an
        animated card.
      </p>

      <form action={sendChristmasGreetingAction} className="mt-8 space-y-4">
        <div>
          <label htmlFor="fromName" className="block text-sm font-medium">
            From (name)
          </label>
          <input
            id="fromName"
            name="fromName"
            required
            maxLength={80}
            autoComplete="name"
            value={fromName}
            onChange={(e) => setFromName(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="toName" className="block text-sm font-medium">
            To (name)
          </label>
          <input
            id="toName"
            name="toName"
            required
            maxLength={80}
            value={toName}
            onChange={(e) => setToName(e.target.value)}
            className={inputClass}
          />
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Add a personal line
          </legend>
          <div className="flex flex-wrap gap-3 text-sm">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="messageKind"
                value="preset"
                checked={messageKind === "preset"}
                onChange={() => setMessageKind("preset")}
              />
              Preset
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="messageKind"
                value="custom"
                checked={messageKind === "custom"}
                onChange={() => setMessageKind("custom")}
              />
              Custom (up to 200 characters)
            </label>
          </div>

          {messageKind === "preset" ? (
            <div className="space-y-2">
              <label htmlFor="presetId" className="sr-only">
                Preset message
              </label>
              <select
                id="presetId"
                name="presetId"
                required
                value={presetId}
                onChange={(e) => setPresetId(e.target.value)}
                className={inputClass}
              >
                {CHRISTMAS_MESSAGE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <textarea
              name="customMessage"
              rows={3}
              required
              maxLength={200}
              placeholder="Your personal line…"
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className={`${inputClass} resize-y`}
            />
          )}

          <label htmlFor="greetingPreview" className="block text-sm font-medium">
            Greeting preview
          </label>
          <textarea
            id="greetingPreview"
            readOnly
            rows={10}
            value={greetingPreview}
            aria-label="Full greeting preview"
            className={previewTextareaClass}
          />
        </fieldset>

        <div>
          <label htmlFor="toEmail" className="block text-sm font-medium">
            To (email)
          </label>
          <input
            id="toEmail"
            name="toEmail"
            type="email"
            required
            autoComplete="email"
            placeholder="they@example.com"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-zinc-500">
            The greeting will be delivered to this inbox.
          </p>
        </div>

        {error ? (
          <p
            className="text-center text-sm text-red-600 dark:text-red-400"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          className="w-full rounded-md bg-red-800 px-3 py-2.5 text-sm font-medium text-white hover:bg-red-900 dark:bg-red-700 dark:hover:bg-red-600"
        >
          Send Christmas greeting
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-zinc-500">
        <Link href="/?landing=1" className="hover:text-foreground">
          ← Dreamdo home
        </Link>
      </p>
    </div>
  );
}