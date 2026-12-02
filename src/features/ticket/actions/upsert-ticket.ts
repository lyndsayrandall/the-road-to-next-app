"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ticketPath, ticketsPath } from "@/paths";
import { getDb } from "@/prisma/db";

export const upsertTicket = async (
  ticketId: number | undefined,
  formData: FormData
) => {


  const data = {
    title: formData.get("title") as string,
    content: formData.get("content") as string,
    status: (formData.get("status") || "OPEN") as "OPEN" | "IN_PROGRESS" | "DONE",
  };
    try {
        const db = await getDb();
        const roleDb = db.asServiceRole();

        await roleDb.orm.public.Ticket.upsert({
        create: {
            ...(ticketId ? { id: ticketId } : {}),
            ...data,
        },
        update: data,
        conflictOn: {
            id: ticketId ?? 0,
        },
        });
    } catch (error) {
            console.log(`${error} `);
        }
  

  revalidatePath(ticketsPath());

  if (ticketId) {
    redirect(ticketPath(ticketId));
  }
};


