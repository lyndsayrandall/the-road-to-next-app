

import type { auth } from "@/lib/auth";

export type AuthUser = typeof auth.$Infer.Session["user"];

type Entity = {
  userId: string | null;
};

export const isOwner = (
  authUser: AuthUser | null | undefined,
  entity: Entity | null | undefined,
): boolean => {
  if (!authUser || !entity || !entity.userId) {
    return false;
  }

  return entity.userId === authUser.id;
};