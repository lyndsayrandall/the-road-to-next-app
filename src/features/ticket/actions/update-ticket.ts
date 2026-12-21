"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ticketsPath } from "@/paths";
import { getDb } from "@/prisma/db";


export const updateTicket = async ( ticketId:number,formData: FormData) => {

    const id = ticketId ;
    const title = formData.get("title") as string;
    const content = formData.get("content") as string;  
    const status = (formData.get("status") ?? undefined) as "OPEN" | "IN_PROGRESS" | "DONE" | undefined; 
 
    // console.log("update:", { id, title, content,status });
    
    try{
            const db = await getDb();
            const roleDb =  db.asServiceRole(); // Or db.asAnon() / db.asUser(jwt)
            await roleDb.orm.public.Ticket
            .where({ id })
            .updateFirst({
                title,
                content,
                status
            });
        } catch (error) {
            console.log(`${error} `);
        }
    
    revalidatePath(ticketsPath());
    redirect(ticketsPath());
    
    
}; // EOFn