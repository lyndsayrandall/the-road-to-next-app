

// eslint-disable-next-line simple-import-sort/imports
import clsx from "clsx";
import { format, parse } from "date-fns";
import { LucideMoreVertical,
         LucidePencil,
         LucideSquareArrowOutUpRight } from "lucide-react";
import Link  from "next/link";
import { Button } from "@/components/ui/button";
import { Card,
         CardContent,
         CardFooter,
         CardHeader,
         CardTitle } from "@/components/ui/card";
import { ticketEditPath, ticketPath } from "@/paths";
import { toCurrencyFromCent } from "@/utils/currency";
import { TICKET_ICONS } from "@/features/ticket/constants";
import { TicketWithUser } from "@/features/ticket/types";
import { TicketMoreMenu } from "@/features/ticket/components/ticket-more-menu";
import { getAuth } from "@/features/auth/queries/get-auth";
import { isOwner } from "@/features/auth/utils/is-owner";
import { cn } from "@/lib/utils";


type TicketItemProps ={
  ticket: TicketWithUser;
  isDetail?: boolean;
}

const TicketItem = async ( {ticket, isDetail}: TicketItemProps) => {

    const { user } = await getAuth();
    const isTicketOwner = isOwner(user, ticket);

    const detailButton =(
      <Button variant= "outline"  size= "icon" >
        <Link href={ticketPath(ticket.id)} prefetch ={true}>
          <LucideSquareArrowOutUpRight className="h-4 w-4" />
        </Link>
      </Button>
    )

    const editButton = isTicketOwner ? (
      <Button variant="outline" size="icon" >
        <Link prefetch={true} href={ticketEditPath(ticket.id)}>
          <LucidePencil className="h-4 w-4" />
        </Link>
      </Button>
    ) : null;

    const moreMenu= isTicketOwner ? (
      <TicketMoreMenu 
            ticket ={ticket}
            trigger = {
              <Button variant="outline" size="icon">
                <LucideMoreVertical className="h-4 w-4" />
              </Button>}
      />
    ) : null; 

    return(
      <div className={clsx("w-full flex gap-x-1", {
        "max-w-[40%]": isDetail,
        "max-w-[30%]": !isDetail,
      })}>
        <Card key={ticket.id}  className = "w-full ">
          <CardHeader>
              <CardTitle className="flex gap-x-2">
                <span>{TICKET_ICONS[ticket.status]}</span>
                <span className="italic text-purple-700">
                  &ensp;{ticket.id}&emsp;
                </span>
                <h3 className="truncate font-semibold">{ticket.title}</h3>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p
                className={clsx("whitespace-break-spaces wrap-break-word", {
                  "line-clamp-3": !isDetail,
                  "max-h-60 overflow-y-auto pr-2": isDetail,
                })}
              >
                {ticket.content}
              </p>
            </CardContent>
            <CardFooter className="flex justify-between">
              <div className={cn("flex w-full flex-col gap-2",
                                 "text-sm text-muted-foreground")}>
                  {/* First line: Deadline & Bounty */}
                  <div className="flex w-full items-center justify-between gap-4">
                    <span>Deadline:  {format(parse(ticket.deadline, "yyyy-MM-dd", new Date()), "dd/MM/yyyy")}
                                      &nbsp;by&nbsp;
                                      {ticket.user.name}</span>
                    <span className="text-right">Bounty: {toCurrencyFromCent(ticket.bounty)}</span>
                  </div>     
                {/* Second line: Created At (left) & Updated At (right) */}
                  <div  className="flex w-full items-center justify-between gap-4 text-xs">
                    <span>Created: {ticket.createdAt.toLocaleDateString()}</span>
                    <span className="text-right">Updated: {ticket.updatedAt.toLocaleDateString()}</span>
                  </div>
                </div>
              </CardFooter>
        </Card>

      <div className="flex flex-col gap-y-1">
        {isDetail ? (
          <>
            {editButton}
            {moreMenu}
          </>
        ) : (
          <>
            {detailButton}
            {editButton}
            {moreMenu}
          </>
        )}
      </div>

      
      </div>

    );
}

export { TicketItem};