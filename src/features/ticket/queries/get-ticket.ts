

import { io } from "next/cache";
import { getDb } from "@/prisma/db"; // Adjust path to where getDb is exported
import { TicketWithUser } from "../types";

export const getTicket = async (id: number): Promise<TicketWithUser | null> => {
  // Must be outside try/catch so Next.js can intercept the prerender bailout
  await io();

  try {
    const db = await getDb();
    const roleDb = db.asServiceRole();

    const ticket = await roleDb.orm.public.Ticket
      .whereUnique({ id })
      .include("user", (u) => u.select("id", "name", "username"))
      .first();

    if (!ticket || !ticket.user) {
      return null;
    }

    console.log(`Returned ticket ${id}.`);
    return ticket as TicketWithUser;
  } catch (error) {
    console.error(`Failed to fetch ticket ${id}:`, error);
    return null;
  }
}; // EOFn