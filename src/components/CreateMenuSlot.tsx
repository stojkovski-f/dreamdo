import { CreateMenu } from "@/components/CreateMenu";
import { requireUser } from "@/lib/auth/require-user";
import { ensureGeneralTasksProject } from "@/lib/general-tasks-project";
import { connection } from "next/server";

export async function CreateMenuSlot() {
  await connection();
  const user = await requireUser();
  const general = await ensureGeneralTasksProject(user.id);

  return <CreateMenu generalProgressHref={`/projects/${general.id}`} />;
}