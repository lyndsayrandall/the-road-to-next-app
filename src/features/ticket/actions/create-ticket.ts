"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  ActionState,
  fromErrorToActionState,
  toActionState,
} from "@/components/form/utils/to-action-state";
import { getAuth } from "@/features/auth/queries/get-auth";
import { signInPath, ticketsPath } from "@/paths";
import { getDb } from "@/prisma/db";

const createTicketSchema = z.object({
  title: z.string().min(1).max(100),
  content: z.string().min(1).max(1024),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Is required"),
  bounty: z.coerce.number().positive(),
});

export const createTicket = async (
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

    const data = createTicketSchema.parse({
      title: formData.get("title"),
      content: formData.get("content"),
      deadline: formData.get("deadline"),
      bounty: Math.round(Number(formData.get("bounty")) * 100),
    });

    await roleDb.orm.public.Ticket.create({
      ...data,
      userId: user.id,
    });
  } catch (error) {
    return fromErrorToActionState(error, formData);
  }

  revalidatePath(ticketsPath());

  return toActionState("SUCCESS", "Ticket Created");
};
