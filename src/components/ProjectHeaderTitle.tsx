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
    <h1 className="min-h-0 text-right md:min-h-[3.25rem] md:text-left">
      <span className="text-xl font-semibold tracking-tight text-foreground md:text-4xl">
        {name ?? "…"}
      </span>
    </h1>
  );
}