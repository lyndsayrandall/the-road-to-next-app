

import { io } from "next/cache";
import { getDb } from "@/prisma/db"; // Adjust path to where getDb is exported

export const getTicket = async (id: number) => {
  // Must be outside try/catch so Next.js can intercept the prerender bailout
  await io();

  try {
    const db = await getDb();
    const roleDb = db.asServiceRole(); // Or db.asAnon() / db.asUser(jwt)

    const ticket = await roleDb.orm.public.Ticket
      .whereUnique({ id })
      .include('user', (u) => u.select("id","name", "username"))
      .first();

    console.log(`Returned ticket ${id}.`);
    return ticket;
  } catch (error) {
    console.error(`Failed to fetch ticket ${id}:`, error);
    return null;
  }
}; // EOFn