"use client";

import { createUserFeeling } from "@/app/feelings/actions";
import {
  defaultFeelingEmoji,
  type FeelingEmojiSection,
} from "@/lib/feeling-emoji-options";
import { useEffect, useRef, useState } from "react";

const fieldClass =
  "mt-1 block w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-zinc-900";

function EmojiGrid({
  emojis,
  selected,
  onSelect,
  keyPrefix,
}: {
  emojis: readonly string[];
  selected: string;
  onSelect: (emoji: string) => void;
  keyPrefix: string;
}) {
  return (
    <div className="grid grid-cols-8 gap-px" role="group">
      {emojis.map((option) => {
        const isSelected = option === selected;
        return (
          <button
            key={`${keyPrefix}-${option}`}
            type="button"
            role="option"
            aria-selected={isSelected}
            title={option}
            onClick={() => onSelect(option)}
            className={`flex h-10 w-full items-center justify-center rounded text-xl leading-none transition-colors hover:bg-black/8 active:scale-95 dark:hover:bg-white/12 ${
              isSelected ? "bg-black/10 dark:bg-white/15" : ""
            }`}
          >
            <span aria-hidden>{option}</span>
          </button>
        );
      })}
    </div>
  );
}

export function AddUserFeelingForm({
  emojiSections,
  expanded,
  onExpandedChange,
}: {
  emojiSections: FeelingEmojiSection[];
  expanded: boolean;
  onExpandedChange: (open: boolean) => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [emoji, setEmoji] = useState(() => defaultFeelingEmoji(emojiSections));

  useEffect(() => {
    if (!pickerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setPickerOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pickerOpen]);

  useEffect(() => {
    if (!pickerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [pickerOpen]);

  async function onSubmit(formData: FormData) {
    setPending(true);
    setError(null);
    try {
      await createUserFeeling(formData);
      formRef.current?.reset();
      setEmoji(defaultFeelingEmoji(emojiSections));
      onExpandedChange(false);
      setPickerOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not add feeling.");
    } finally {
      setPending(false);
    }
  }

  function closeForm() {
    onExpandedChange(false);
    setPickerOpen(false);
    setError(null);
    formRef.current?.reset();
    setEmoji(defaultFeelingEmoji(emojiSections));
  }

  if (!expanded) {
    return null;
  }

  return (
    <>
      <form
        ref={formRef}
        action={onSubmit}
        className="rounded-xl border border-black/10 bg-white/80 p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900/80"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-foreground">New feeling</p>
          <button
            type="button"
            onClick={closeForm}
            className="text-xs text-zinc-500 hover:text-foreground"
          >
            Cancel
          </button>
        </div>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-black/15 bg-white text-2xl leading-none dark:border-white/15 dark:bg-zinc-900"
            aria-label="Choose emoji"
            title="Choose emoji"
          >
            {emoji || "😊"}
          </button>
          <label className="min-w-0 flex-1 text-sm">
            <span className="sr-only">Name</span>
            <input
              name="name"
              required
              placeholder="Name, e.g. grounded"
              className={fieldClass}
              autoComplete="off"
            />
          </label>
          <button
            type="submit"
            disabled={pending || !emoji}
            className="shrink-0 self-end rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:opacity-60"
          >
            {pending ? "…" : "Add"}
          </button>
        </div>
        <input type="hidden" name="emoji" value={emoji} required />
        {error ? (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        ) : null}
      </form>

      {pickerOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center sm:p-6"
          role="presentation"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            aria-label="Close emoji picker"
            onClick={() => setPickerOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Choose emoji"
            className="relative z-10 w-full max-w-[20.5rem] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-2xl dark:border-white/10 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between border-b border-black/8 px-3.5 py-2.5 dark:border-white/10">
              <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                Pick an emoji
              </span>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="rounded-md px-2 py-1 text-xs font-medium text-foreground hover:bg-black/5 dark:hover:bg-white/10"
              >
                Done
              </button>
            </div>
            <div
              className="max-h-[19rem] overflow-y-auto p-2"
              role="listbox"
              aria-label="Emojis"
            >
              {emojiSections.map((section, index) => (
                <div
                  key={section.id}
                  className={
                    index > 0
                      ? "mt-2 border-t border-black/10 pt-2 dark:border-white/10"
                      : ""
                  }
                >
                  <p className="mb-1.5 px-0.5 text-[11px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    {section.label}
                  </p>
                  <EmojiGrid
                    keyPrefix={section.id}
                    emojis={section.emojis}
                    selected={emoji}
                    onSelect={(option) => {
                      setEmoji(option);
                      setPickerOpen(false);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}