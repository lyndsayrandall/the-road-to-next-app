"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {  fromErrorToActionState,
          toActionState } from "@/components/form/utils/to-action-state";
import { getAuth } from "@/features/auth/queries/get-auth";
import { isOwner } from "@/features/auth/utils/is-owner";
import { signInPath, ticketPath, ticketsPath } from "@/paths";
import { getDb } from "@/prisma/db";
import {  TICKET_STATUSES, 
          TicketStatus } from "../types";






const updateTicketStatusSchema = z.enum(TICKET_STATUSES);



export const updateTicketStatus = async (
                                    ticketId: number | undefined,
                                    status: TicketStatus
                                  ) => {

   // Printed to the console first
  console.log("ENUMERATED STATUSES:", TICKET_STATUSES);
  const { user } = await getAuth();
  if (!user) {
    redirect(signInPath());
  }
  
  try {
    if (!ticketId) {
      return toActionState("ERROR", "Ticket not found");
    }

    const db = await getDb();
    const roleDb = db.asServiceRole();

    const ticket = await roleDb.orm.public.Ticket.where({
      id: ticketId,
    }).first();

    if (!ticket || !isOwner(user, ticket)) {
      return toActionState("ERROR", "Not authorized");
    }  



      
    const parsedStatus = updateTicketStatusSchema.parse( status );
    
    console.log("Update Status",{parsedStatus})

    await roleDb.orm.public.Ticket
    .where({ id: ticketId }) // Sets [TypeState].hasWhere = true
    .updateFirst({
        status: parsedStatus ,
    });
  } catch (error) {
      
      return fromErrorToActionState(error);
  }

  if (ticketId)
    revalidatePath(ticketPath(ticketId));
  
  revalidatePath(ticketsPath());
 
  return toActionState("SUCCESS", "Status updated");
};