import { ProjectStatus } from "@/generated/prisma/enums";
import Link from "next/link";

const fieldClass =
  "mt-1 w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-foreground outline-none focus:border-foreground dark:border-white/15 dark:bg-zinc-900";

export type ProjectFormValues = {
  name: string;
  goal: string;
  description: string;
  status: string;
  startDate: string;
  targetDate: string;
  isPrio: boolean;
};

export function ProjectForm({
  action,
  values,
  discardHref,
  className,
}: {
  action: (formData: FormData) => void | Promise<void>;
  values?: Partial<ProjectFormValues>;
  discardHref: string;
  className?: string;
}) {
  return (
    <form
      action={action}
      className={className ?? "flex max-w-xl flex-col gap-5 px-8 pt-10 pb-16"}
    >
      <label className="text-sm">
        <strong>Project Name</strong>
        <input
          name="name"
          required
          defaultValue={values?.name ?? ""}
          className={fieldClass}
        />
      </label>
      <label className="text-sm">
        Goal
        <input name="goal" defaultValue={values?.goal ?? ""} className={fieldClass} />
      </label>
      <label className="text-sm">
        Description
        <textarea
          name="description"
          rows={4}
          defaultValue={values?.description ?? ""}
          className={fieldClass}
        />
      </label>
      <label className="text-sm">
        Status
        <select
          name="status"
          defaultValue={values?.status ?? ProjectStatus.idle}
          className={fieldClass}
        >
          {Object.values(ProjectStatus).map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
      <label className="text-sm">
        Starting date
        <input
          name="startDate"
          type="date"
          defaultValue={values?.startDate ?? ""}
          className={fieldClass}
        />
      </label>
      <label className="text-sm">
        Target date
        <input
          name="targetDate"
          type="date"
          defaultValue={values?.targetDate ?? ""}
          className={fieldClass}
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          name="isPrio"
          type="checkbox"
          defaultChecked={values?.isPrio ?? false}
          className="size-4"
        />
        prio
      </label>
      <div className="mt-4 flex items-center justify-end gap-3">
        <Link
          href={discardHref}
          className="rounded-md border border-black/15 px-4 py-2 text-sm dark:border-white/15"
        >
          Discard
        </Link>
        <button
          type="submit"
          className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          Save
        </button>
      </div>
    </form>
  );
}
