"use client";

import { AddUserFeelingForm } from "@/components/AddUserFeelingForm";
import type { FeelingEmojiSection } from "@/lib/feeling-emoji-options";
import { useState } from "react";

export function UserFeelingsPanel({
  emojiSections,
}: {
  emojiSections: FeelingEmojiSection[];
}) {
  const [formOpen, setFormOpen] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-zinc-500">
          Create your own feelings
        </h2>
        {!formOpen ? (
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="inline-flex shrink-0 items-center rounded-md border border-black/15 bg-white px-3 py-2 text-sm font-medium text-foreground hover:bg-black/5 dark:border-white/15 dark:bg-zinc-900 dark:hover:bg-white/10"
          >
            Create new feeling
          </button>
        ) : null}
      </div>

      {formOpen ? (
        <div className="mt-4">
          <AddUserFeelingForm
            emojiSections={emojiSections}
            expanded={formOpen}
            onExpandedChange={setFormOpen}
          />
        </div>
      ) : null}
    </div>
  );
}