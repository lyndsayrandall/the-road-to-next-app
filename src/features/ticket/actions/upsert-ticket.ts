"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { setCookieByKey } from "@/actions/cookies";
import {
  ActionState,
  fromErrorToActionState,
  toActionState,
} from "@/components/form/utils/to-action-state";
import { getAuth } from "@/features/auth/queries/get-auth";
import { isOwner } from "@/features/auth/utils/is-owner";
import { signInPath, ticketPath, ticketsPath } from "@/paths";
import { getDb } from "@/prisma/db";

const upsertTicketSchema = z.object({
  title: z.string().min(1).max(100),
  content: z.string().min(1).max(1024),
  status: z.enum(["OPEN", "IN_PROGRESS", "DONE"]).default("OPEN"),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Is required"),
  bounty: z.coerce.number().positive(),
});

export const upsertTicket = async (
  ticketId: number | undefined,
  _actionState: ActionState,
  formData: FormData
) => {
  const { user } = await getAuth();

  if (!user) {
    redirect(signInPath());
  }

  try {
    const db = await getDb();
    const roleDb = db.asServiceRole();

  if (ticketId) {
    const ticket = await roleDb.orm.public.Ticket.where({
      id: ticketId,
    }).first();

    if (!ticket || !isOwner(user, ticket)) {
      return toActionState("ERROR", "Not authorized");
    }
  }

    const bountyCents = Math.round(Number(formData.get("bounty")) * 100);
    const data = upsertTicketSchema.parse({
      title: formData.get("title"),
      content: formData.get("content"),
      status: (formData.get("status") || "OPEN") as
        | "OPEN"
        | "IN_PROGRESS"
        | "DONE",
      deadline: formData.get("deadline"),
      bounty: bountyCents,
    });

    if (ticketId) {
      await roleDb.orm.public.Ticket
        .where({ id: ticketId })
        .updateFirst(data);
    } else {
      await roleDb.orm.public.Ticket.create({
        ...data,
        userId: user.id,
      });
    }
  } catch (error) {
    return fromErrorToActionState(error, formData);
  }

  revalidatePath(ticketsPath());

  if (ticketId) {
    await setCookieByKey("toast", "Ticket Updated");
    revalidatePath(ticketPath(ticketId));
    revalidatePath(`${ticketPath(ticketId)}/edit`);
    redirect(ticketPath(ticketId));
  }

  return toActionState("SUCCESS", "Ticket Created");
};

