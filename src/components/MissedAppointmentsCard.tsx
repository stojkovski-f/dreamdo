import { MissedAppointmentsCardClient } from "@/components/MissedAppointmentsCardClient";
import { requireUser } from "@/lib/auth/require-user";
import { findMissedTimeBlocksPast7Days } from "@/lib/time-block.server";
import { connection } from "next/server";

export async function MissedAppointmentsCard() {
  await connection();
  const user = await requireUser();
  const blocks = await findMissedTimeBlocksPast7Days(user.id);
  if (blocks.length === 0) return null;

  return <MissedAppointmentsCardClient blocks={blocks} />;
}