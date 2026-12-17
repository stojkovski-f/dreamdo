import { UserMenu } from "@/components/UserMenu";
import { requireUser } from "@/lib/auth/require-user";
import { connection } from "next/server";

export async function UserMenuSlot() {
  await connection();
  const user = await requireUser();
  return <UserMenu name={user.name} />;
}