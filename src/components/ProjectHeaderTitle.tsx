"use client";

import { getProjectName } from "@/app/projects/actions";
import { useEffect, useState } from "react";

export function ProjectHeaderTitle({ projectId }: { projectId: string }) {
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getProjectName(projectId).then((value) => {
      if (!cancelled) setName(value);
    });
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  return (
    <h1 className="min-h-[3.25rem]">
      <span className="text-4xl font-semibold tracking-tight text-foreground">
        {name ?? "…"}
      </span>
    </h1>
  );
}