

import { Suspense } from "react";
import { CardCompact } from "@/components/card-compact";
import { Heading } from "@/components/heading";
import { Spinner } from "@/components/spinner";
// import { TicketCreateForm } from "@/features/ticket/components/ticket-create-form";
import { TicketList } from "@/features/ticket/components/ticket-list";
import { TicketUpsertForm } from "@/features/ticket/components/ticket-upsert-form";
// import { ErrorBoundary } from "react-error-boundary";
// import { Placeholder } from "@/components/placeholder";


const TicketsPage = () => {

  
  

  return (
    <div className = "flex-1 flex flex-col gap-y-8">
      <Heading title="Tickets" description="All your tickets at one place" />

      <CardCompact
        title="Create Ticket"
        description="A new ticket will be created"
        className="w-full max-w-[30%] self-center "
        // content={<TicketUpdateForm ticket={ticket} />}
        content={<TicketUpsertForm  />}
      />

        
        <Suspense key= "ticketlistfetch" fallback={ <Spinner /> }>
          <TicketList />
        </Suspense>
        
    </div>
  );
};

export default TicketsPage;