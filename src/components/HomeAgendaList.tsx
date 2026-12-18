"use client";

import { TaskRows, type ProjectTaskItem } from "@/components/ProjectTasks";
import { TimeBlockAgendaRow } from "@/components/TimeBlockAgendaRow";
import {
  timeBlockIsFinished,
  timeBlockStartsAt,
  type TimeBlockAgendaVariant,
  type TimeBlockRecord,
} from "@/lib/time-block";
import { useMemo } from "react";

type AgendaEntry =
  | { kind: "task"; sortAt: number; done: boolean; task: ProjectTaskItem }
  | { kind: "block"; sortAt: number; done: boolean; block: TimeBlockRecord };

function mergeAgenda(tasks: ProjectTaskItem[], timeBlocks: TimeBlockRecord[]) {
  const entries: AgendaEntry[] = [
    ...tasks.map((task) => ({
      kind: "task" as const,
      sortAt: task.scheduledAt ? new Date(task.scheduledAt).getTime() : 0,
      done: task.done,
      task,
    })),
    ...timeBlocks.map((block) => ({
      kind: "block" as const,
      sortAt: timeBlockStartsAt(block.dateKey, block.startMin).getTime(),
      done: timeBlockIsFinished(block.status),
      block,
    })),
  ];
  entries.sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      a.sortAt - b.sortAt ||
      (a.kind === "task" ? a.task.name : a.block.description).localeCompare(
        b.kind === "task" ? b.task.name : b.block.description,
      ),
  );
  return entries;
}

export function HomeAgendaList({
  tasks,
  timeBlocks,
  timeBlockVariant = "today",
}: {
  tasks: ProjectTaskItem[];
  timeBlocks: TimeBlockRecord[];
  timeBlockVariant?: TimeBlockAgendaVariant;
}) {
  const entries = useMemo(
    () => mergeAgenda(tasks, timeBlocks),
    [tasks, timeBlocks],
  );

  if (entries.length === 0) return null;

  return (
    <ul className="mt-2">
      {entries.map((entry) =>
        entry.kind === "task" ? (
          <TaskRows
            key={`task-${entry.task.id}`}
            tasks={[entry.task]}
            editableNames
            embedInList
          />
        ) : (
          <TimeBlockAgendaRow
            key={`block-${entry.block.id}`}
            block={entry.block}
            variant={timeBlockVariant}
          />
        ),
      )}
    </ul>
  );
}