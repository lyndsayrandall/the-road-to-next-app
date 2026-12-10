"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { setCookieByKey } from "@/actions/cookies";
import {  ActionState,
          fromErrorToActionState,
          toActionState } from "@/components/form/utils/to-action-state";
import { ticketPath, ticketsPath } from "@/paths";
import { getDb } from "@/prisma/db";



const upsertTicketSchema = z.object({

  title: z.string().min(1).max(100),
  content: z.string().min(1).max(1024),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Is required" ),
  bounty: z.coerce.number().positive(),

})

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

      const bountyCents  = Math.round(Number(formData.get("bounty"))*100);
      const data = upsertTicketSchema.parse({
          title: formData.get("title") ,
          content: formData.get("content") ,
          status: (formData.get("status") || "OPEN") as "OPEN" | "IN_PROGRESS" | "DONE",
          deadline: formData.get("deadline"),
          bounty: bountyCents,
        });
      const db = await getDb();
      const roleDb = db.asServiceRole();

      await roleDb.orm.public.Ticket.upsert({
      create: {
          ...(ticketId ? { id: ticketId } : {}),
          ...data,
          userId: user.id,
      },
      update: data,
      conflictOn: {
          id: ticketId ?? 0,
      },
      });
  } catch (error) {
      // console.log(`${error} `);
      return fromErrorToActionState(error, formData);
  }


  revalidatePath(ticketsPath());

  if (ticketId) {
    await setCookieByKey("toast", "Ticket Updated");
    revalidatePath(ticketPath(ticketId));
    revalidatePath(ticketsPath());
    redirect(ticketPath(ticketId));
    
  }
  return toActionState(
    "SUCCESS",
    "Ticket Created");
};


function getAuth(): { user: any; } | PromiseLike<{ user: any; }> {
  throw new Error("Function not implemented.");
}

function signInPath(): any {
  throw new Error("Function not implemented.");
}

