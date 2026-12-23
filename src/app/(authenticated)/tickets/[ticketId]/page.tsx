// Had to put this in to avoid issues created in the
// static dynamic section of the course.
// export const instant = false;

import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Spinner } from "@/components/spinner";
import { Separator } from "@/components/ui/separator";
import { getAuthOrRedirect } from "@/features/auth/queries/get-auth-or-redirect";
import { TicketItem } from "@/features/ticket/components/ticket-item"
import { getTicket } from "@/features/ticket/queries/get-ticket";
import { homePath } from "@/paths";



type TicketPageProps = {
  params: Promise<{
    ticketId: number;
  }>;
};

const TicketContent = async ({ params }: TicketPageProps) => {

  await getAuthOrRedirect();
  
  const { ticketId } = await params;
  await connection();
  const ticket = await getTicket(ticketId);

  if (!ticket) {
      notFound();
  }

  return (

    <div className="flex-1 flex flex-col gap-y-8">
      <Breadcrumbs
        breadcrumbs={[
          { title: "Tickets", href: homePath() },
          { title: ticket.title },
        ]}
      />

      <Separator />
    
      <div className = "flex justify-center animate-fade-from-left">
        <TicketItem ticket={ticket} isDetail={true} />
      </div>
    </div>

  );
};
const TicketPage = ({ params }: TicketPageProps) => {
  return (
    <Suspense fallback={<Spinner />}>
      <TicketContent params={params} />
    </Suspense>
  );
};
export default TicketPage;