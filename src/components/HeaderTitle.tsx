"use client";

import { ProjectHeaderTitle } from "@/components/ProjectHeaderTitle";
import { TodayTitle } from "@/components/TodayTitle";
import { usePathname } from "next/navigation";

export function HeaderTitle() {
  const pathname = usePathname();
  const detailMatch = pathname.match(/^\/projects\/([^/]+)$/);

  if (detailMatch) {
    return <ProjectHeaderTitle projectId={detailMatch[1]} />;
  }

  return <TodayTitle />;
}