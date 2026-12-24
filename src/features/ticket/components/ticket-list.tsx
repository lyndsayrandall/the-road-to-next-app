


import { Placeholder } from "@/components/placeholder";
import { SearchInput } from "@/components/search-input";
import { SortSelect } from "@/components/sort-select";
import { cn } from "@/lib/utils";
import { getTickets } from "../queries/get-tickets";
import { ParsedSearchParams } from "../search-params";
import { TicketItem } from "./ticket-item";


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
        <SearchInput placeholder="Search tickets ..." />
        <SortSelect
          options={[
            { sortKey: "createdAt", sortValue: "desc", label: "Newest",  },
            { sortKey: "bounty", sortValue: "desc", label: "Bounty" },
            { sortKey: "title", sortValue:"asc", label: "Title "}
          ]}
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