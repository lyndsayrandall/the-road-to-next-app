

import { io } from "next/cache";
import { getDb } from "@/prisma/db"; // Adjust path to where getDb is exported
import { TicketWithUser } from "../types";

export const getTickets = async () : Promise<TicketWithUser[]>  => {

  // Must be outside try/catch so Next.js can intercept the prerender bailout
  await io();

  try{
  
  const db = await getDb();

  const roleDb =  db.asServiceRole(); // Or db.asAnon() / db.asUser(jwt)
  
  const tickets = await roleDb.orm.public.Ticket
    .include('user', (u) => u.select("id","name", "username"))
    .orderBy((t) => t.createdAt.desc())
    .all();
  

  return tickets as TicketWithUser[];
  } catch (error) {
    console.error("Failed to fetch tickets:", error);
    return [];
  }
};//EoFn