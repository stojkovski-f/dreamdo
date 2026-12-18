"use client";

import { IdentityStatementFormDialog } from "@/components/IdentityStatementFormDialog";
import { useState } from "react";

export function AddIdentityStatementButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="shrink-0 text-sm text-zinc-500 hover:text-foreground"
      >
        add new identity statement
      </button>
      <IdentityStatementFormDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}