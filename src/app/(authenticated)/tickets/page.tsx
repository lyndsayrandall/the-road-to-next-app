

import { Suspense } from "react";
import { CardCompact } from "@/components/card-compact";
import { Heading } from "@/components/heading";
import { Spinner } from "@/components/spinner";
import { AuthGuard } from "@/features/auth/components/auth-guard";
import { getAuth } from "@/features/auth/queries/get-auth";
import { TicketList } from "@/features/ticket/components/ticket-list";
import { TicketUpsertForm } from "@/features/ticket/components/ticket-upsert-form";
import { getBaseUrl } from "@/utils/url";


async function UserTicketList() {
  const { user } = await getAuth();
  return <TicketList userId={user?.id} />;
}



const TicketsPage = async () => {

  // const { user } = await getAuth();

  console.log(getBaseUrl());

 

  return (
  
    <div className = "flex-1 flex flex-col gap-y-8">
      <Heading 
          title="My Tickets" 
          description="All your tickets at one place" />

      <Suspense fallback={<Spinner />}>
        <AuthGuard>
          <CardCompact
            title="Create Ticket"
            description="A new ticket will be created"
            className="w-full max-w-[30%] self-center"
            content={<TicketUpsertForm />}
          />

          <Suspense key="ticketlistfetch" fallback={<Spinner />}>
             <UserTicketList />
          </Suspense>
        </AuthGuard>
      </Suspense>
        
    </div>
  
  );
};

export default TicketsPage;