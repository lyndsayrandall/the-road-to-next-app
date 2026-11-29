"use server";

import { redirect } from "next/navigation";
import { ticketsPath } from "@/paths";
import { getDb } from "@/prisma/db"; // Adjust path to where getDb is exported

export const deleteTicket = async (id: number) => {

    const db = await getDb();
    const roleDb =  db.asServiceRole(); // Or db.asAnon() / db.asUser(jwt)
    console.log(`Deleted ticket ${id} .`);
    await roleDb.orm.public.Ticket.whereUnique({ id   }).delete();
    redirect(ticketsPath());
    
}; // EOFn