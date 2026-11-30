"use server";

import { revalidatePath } from "next/cache";
import { ticketsPath } from "@/paths";
import { getDb } from "@/prisma/db";


export const createTicket = async ( formData: FormData) => {

    const title = formData.get("title") as string;
    const content = formData.get("content") as string;    

    console.log("Created ticket:", { title, content });
    
    try{
        const db = await getDb();
        const roleDb =  db.asServiceRole(); // Or db.asAnon() / db.asUser(jwt)
        await roleDb.orm.public.Ticket.create({
            title,
            content
        });
    } catch (error) {
           console.log(`${error} `);
    }
    
    revalidatePath(ticketsPath());
    
    
}; // EOFn