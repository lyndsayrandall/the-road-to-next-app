"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {  fromErrorToActionState,
          toActionState } from "@/components/form/utils/to-action-state";
import { ticketPath, ticketsPath } from "@/paths";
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
  
  try {

      
    const parsedStatus = updateTicketStatusSchema.parse( status );
    
    console.log("Update Status",{parsedStatus})
    const db = await getDb();
    const roleDb = db.asServiceRole();

    await roleDb.orm.public.Ticket
    .where({ id: ticketId }) // Sets [TypeState].hasWhere = true
    .update({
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