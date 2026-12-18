import { clearDemoUserCookie } from "@/lib/demo-user-cookie";
import { finalizeDemoForMember } from "@/lib/purge-user-data";

/** Runs demo-user teardown and removes any rows copied onto the member account. */
export async function cleanupDemoSessionForMember(
  memberId: string,
  demoUserId: string,
) {
  await finalizeDemoForMember(memberId, demoUserId);
  await clearDemoUserCookie();
}