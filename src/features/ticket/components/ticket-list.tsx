


import { Placeholder } from "@/components/placeholder";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TICKET_SORT_OPTIONS } from "../constants";
import { getTickets } from "../queries/get-tickets";
import { ParsedSearchParams } from "../search-params";
import { TicketItem } from "./ticket-item";
import { TicketPagination } from "./ticket-pagination";
import { TicketSearchInput } from "./ticket-search-input";
import { TicketSortSelect } from "./ticket-sort-select";


type TicketListProps = {
  userId?: string;
  searchParams: ParsedSearchParams;
};


const TicketList = async ({ userId, searchParams }: TicketListProps) => {

  const { list: tickets, metadata: ticketMetadata } = await getTickets(
    userId,
    searchParams
  );

  return (
    <div className={cn( "flex-1 flex flex-col items-center",
                         "gap-y-4",
                         "animate-fade-from-top"
                        )}>
      {/* Search & Sort: full width aligned with TicketItem outer edges */}
      <div className="w-full max-w-lg flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="flex-1">
          <TicketSearchInput placeholder="Search tickets ..." />
        </div>
        <div className="shrink-0">
          <TicketSortSelect options={TICKET_SORT_OPTIONS} />
        </div>
      </div>

      {tickets.length ? (
        tickets.map((ticket) => <TicketItem key={ticket.id} ticket={ticket} />)
      ) : (
        <Placeholder label="No tickets found" />
      )}

    {/* Pagination Container */}
      <TicketPagination paginatedTicketMetadata={ticketMetadata}
                        className="max-w-lg" />


    </div>
  );
};

export { TicketList };