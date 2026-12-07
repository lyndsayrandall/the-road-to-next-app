




import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CardCompact } from "@/components/card-compact";
// import { TicketUpdateForm } from "@/features/ticket/components/ticket-update-form";
import { TicketUpsertForm } from "@/features/ticket/components/ticket-upsert-form";
import { getTicket } from "@/features/ticket/queries/get-ticket";

type TicketEditPageProps = {
  params: Promise<{
    ticketId: number;
  }>;
};

// 1. Extract the dynamic data fetching into its own async component
const TicketEditContent = async ({ params }: TicketEditPageProps) => {
  const { ticketId } = await params;

  // Tell Next.js to wait for a real request before the DB pool calls Date.now()
  await connection();
  
  const ticket = await getTicket(Number(ticketId));

  if (!ticket) {
    notFound();
  }

  return (
    <CardCompact
      title="Edit Ticket"
      description="Edit an existing ticket"
      className="w-full max-w-[30%] animate-fade-from-top"
      content={<TicketUpsertForm ticket={ticket} />}
    />
  );
};

// 2. Wrap it in <Suspense> inside the main page component
const TicketEditPage = ({ params }: TicketEditPageProps) => {
  return (
    <div className="flex-1 flex flex-col justify-center items-center">
      <Suspense fallback={<div>Loading ticket...</div>}>
        <TicketEditContent params={params} />
      </Suspense>
    </div>
  );
};

export default TicketEditPage;