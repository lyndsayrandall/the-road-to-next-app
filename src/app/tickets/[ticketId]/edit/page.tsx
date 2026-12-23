




import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CardCompact } from "@/components/card-compact";
import { Spinner } from "@/components/spinner";
import { getAuthOrRedirect } from "@/features/auth/queries/get-auth-or-redirect";
import { isOwner } from "@/features/auth/utils/is-owner";
import { TicketUpsertForm } from "@/features/ticket/components/ticket-upsert-form";
import { getTicket } from "@/features/ticket/queries/get-ticket";
import { homePath, ticketPath } from "@/paths";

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
  
  const isTicketOwner = isOwner(user, ticket);

   if (!ticket || !isTicketOwner) {
    notFound();
  }
  return (
     <div className="flex-1 flex flex-col gap-y-8 ">
      <Breadcrumbs
        breadcrumbs={[
          { title: "Tickets", href: homePath() },
          { title: ticket.title, href: ticketPath(ticket.id) },
          { title: "Edit" },
        ]}
      />
      <div className="flex-1 flex flex-col justify-center items-center">
        <CardCompact
          title="Edit Ticket"
          description="Edit an existing ticket"
          className="w-full max-w-[30vw] animate-fade-from-top"
          content={<TicketUpsertForm 
                    key={`${ticket.id}-${ticket.updatedAt.toISOString()}`}
                    ticket={ticket} />}
        />
      </div>
    </div>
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
