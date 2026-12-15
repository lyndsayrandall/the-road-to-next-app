import { getAuth } from "@/features/auth/queries/get-auth";
import { WindowSessionGuard } from "./window-session-guard";

export async function WindowSessionGuardSlot() {
  const { session } = await getAuth();

  return <WindowSessionGuard isSignedIn={Boolean(session)} />;
}
