


import { Placeholder } from "@/components/placeholder";
import { cn } from "@/lib/utils";
import { TICKET_SORT_OPTIONS } from "../constants";
import { getTickets } from "../queries/get-tickets";
import { ParsedSearchParams } from "../search-params";
import { TicketItem } from "./ticket-item";
import { TicketSearchInput } from "./ticket-search-input";
import { TicketSortSelect } from "./ticket-sort-select";


type TicketListProps = {
  userId?: string;
  searchParams: ParsedSearchParams;
};


const TicketList = async ({ userId, searchParams }: TicketListProps) => {

  const tickets = await getTickets(userId, searchParams);

  return (
    <div className={cn( "flex-1 flex flex-col items-center",
                         "gap-y-4",
                         "animate-fade-from-top"
                        )}>
      <div className="w-full max-w-[30%] flex gap-x-2 ">
        <TicketSearchInput placeholder="Search tickets ..." />
        <TicketSortSelect
          options={TICKET_SORT_OPTIONS}
        />
      </div>

      {tickets.length ? (
        tickets.map((ticket) => <TicketItem key={ticket.id} ticket={ticket} />)
      ) : (
        <Placeholder label="No tickets found" />
      )}
    </div>
  );
};

export { TicketList };