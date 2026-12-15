


import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CardCompact } from "@/components/card-compact";
import { Spinner } from "@/components/spinner";
import { getAuthOrRedirect } from "@/features/auth/queries/get-auth-or-redirect";
import { isOwner } from "@/features/auth/utils/is-0wner";
import { TicketUpsertForm } from "@/features/ticket/components/ticket-upsert-form";
import { getTicket } from "@/features/ticket/queries/get-ticket";

type TicketEditPageProps = {
  params: Promise<{
    ticketId: string;
  }>;
};

const TicketEditContent = async ({ params }: TicketEditPageProps) => {
  
  const { user } = await getAuthOrRedirect();

  const { ticketId } = await params;
  await connection();
  const ticket = await getTicket(Number(ticketId));
  const isTicketFound = Boolean(ticket);
  const isTicketOwner = isOwner(user, ticket);

  if (!isTicketFound || !isTicketOwner) {
    notFound();
  }
  return (
    <CardCompact
      title="Edit Ticket"
      description="Edit an existing ticket"
      className="w-full max-w-[30%] animate-fade-from-top"
      content={<TicketUpsertForm 
                key={`${ticket.id}-${ticket.updatedAt.toISOString()}`}
                ticket={ticket} />}
    />
  );
};

const TicketEditPage = ({ params }: TicketEditPageProps) => {
  return (
    <div className="flex-1 flex flex-col justify-center items-center">
      <Suspense fallback={<Spinner />}>
        <TicketEditContent params={params} />
      </Suspense>
    </div>
  );
};

export default TicketEditPage;
