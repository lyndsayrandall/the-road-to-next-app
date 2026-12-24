


import { SearchParams } from "nuqs/server";
import { Suspense } from "react";
import { CardCompact } from "@/components/card-compact";
import { Heading } from "@/components/heading";
import { Spinner } from "@/components/spinner";
import { AuthGuard } from "@/features/auth/components/auth-guard";
import { getAuth } from "@/features/auth/queries/get-auth";
import { TicketList } from "@/features/ticket/components/ticket-list";
import { TicketUpsertForm } from "@/features/ticket/components/ticket-upsert-form";
import { searchParamsCache } from "@/features/ticket/search-params";
import { getBaseUrl } from "@/utils/url";

type TicketsPageProps = {
  searchParams: Promise<SearchParams>;
};

export async function UserTicketList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [{ user }, resolvedSearchParams] = await Promise.all([
    getAuth(),
    searchParams,
  ]);

  const parsedSearchParams = searchParamsCache.parse(resolvedSearchParams);

  return (
    <Suspense
      key={JSON.stringify(parsedSearchParams)}
      fallback={<Spinner />}
    >
      <TicketList
        userId={user?.id}
        searchParams={parsedSearchParams}
      />
    </Suspense>
  );
}

const TicketsPage = ({ searchParams }: TicketsPageProps) => {
  console.log(getBaseUrl());


  return (
    <div className="flex-1 flex flex-col gap-y-8">
      <Heading title="My Tickets" description="All your tickets at one place" />

      <Suspense fallback={<Spinner />}>
        <AuthGuard>
          <CardCompact
            title="Create Ticket"
            description="A new ticket will be created"
            className="w-full max-w-[30%] self-center"
            content={<TicketUpsertForm />}
          />
          
          <UserTicketList searchParams={searchParams} />

        </AuthGuard>
      </Suspense>
    </div>
  );
};

export default TicketsPage;
