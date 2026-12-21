"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { setCookieByKey } from "@/actions/cookies";
import {
  fromErrorToActionState,
  toActionState,
} from "@/components/form/utils/to-action-state";
import { getAuth } from "@/features/auth/queries/get-auth";
import { isOwner } from "@/features/auth/utils/is-owner";
import { signInPath, ticketsPath } from "@/paths";
import { getDb } from "@/prisma/db";

export const deleteTicket = async (id: number) => {
  const { user } = await getAuth();

  if (!user) {
    redirect(signInPath());
  }

  try {
    const db = await getDb();
    const roleDb = db.asServiceRole();

    const ticket = await roleDb.orm.public.Ticket.where({
      id,
    }).first();

    if (!ticket || !isOwner(user, ticket)) {
      return toActionState("ERROR", "Not authorized");
    }

    await roleDb.orm.public.Ticket.whereUnique({ id }).deleteFirst();
  } catch (error) {
    return fromErrorToActionState(error);
  }

  revalidatePath(ticketsPath());
  await setCookieByKey("toast", "Ticket Deleted");
  redirect(ticketsPath());
};
