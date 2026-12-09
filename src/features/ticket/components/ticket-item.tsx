

// eslint-disable-next-line simple-import-sort/imports
import clsx from "clsx";
import { format, parse } from "date-fns";
import { LucideMoreVertical,
         LucidePencil,
         LucideSquareArrowOutUpRight,
         LucideTrash } from "lucide-react";
import Link  from "next/link";
import { Button } from "@/components/ui/button";
import { Card,
         CardContent,
         CardFooter,
         CardHeader,
         CardTitle } from "@/components/ui/card";
import { ticketEditPath, ticketPath } from "@/paths";
import { toCurrencyFromCent } from "@/utils/currency";
import { deleteTicket } from "@/features/ticket/actions/delete-ticket";
import { TICKET_ICONS } from "@/features/ticket/constants";
import { Ticket } from "@/features/ticket/types";
import { TicketMoreMenu } from "@/features/ticket/components/ticket-more-menu";
import { ConfirmDialog } from "@/components/confirm-dialog";

type TicketItemProps ={
  ticket: Ticket;
  isDetail?: boolean;
}

const TicketItem =( {ticket, isDetail}: TicketItemProps) => {

    const detailButton =(
      <Button variant= "outline"  size= "icon" >
        <Link href={ticketPath(ticket.id)} prefetch ={true}>
          <LucideSquareArrowOutUpRight className="h-4 w-4" />
        </Link>
      </Button>
    )

    const deleteButton = (
      <ConfirmDialog
        action={deleteTicket.bind(null, ticket.id)}
        trigger={
          <Button variant="outline" size="icon">
            <LucideTrash className="h-4 w-4" />
          </Button>
        }
      />
    );

    const editButton = (
      <Button variant="outline" size="icon" >
        <Link prefetch={true} href={ticketEditPath(ticket.id)}>
          <LucidePencil className="h-4 w-4" />
        </Link>
      </Button>
    );

    const moreMenu=(
      <TicketMoreMenu 
            ticket ={ticket}
            trigger = {
              <Button variant="outline" size="icon">
                <LucideMoreVertical className="h-4 w-4" />
              </Button>}
      />
    )  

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
              <span className="line-clamp-3 whitespace-break-spaces">
                {ticket.content}
              </span>
            </CardContent>
            <CardFooter className="flex justify-between">
              <p className="text-sm text-muted-foreground">
                {format(parse(ticket.deadline, "yyyy-MM-dd", new Date()), "dd/MM/yyyy")}
              </p>
              <p className="text-sm text-muted-foreground  tabular-nums">
                {toCurrencyFromCent(ticket.bounty)}
              </p>
            </CardFooter>
        </Card>

      <div className="flex flex-col gap-y-1">
        {isDetail ? (
          <>
            {editButton}
            {deleteButton}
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