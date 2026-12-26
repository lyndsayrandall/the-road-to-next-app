



import { SearchParams } from "nuqs/server";
import { Suspense } from "react";
import { Heading } from "@/components/heading";
import { Spinner } from "@/components/spinner";
import { TicketList } from "@/features/ticket/components/ticket-list";
import { searchParamsCache } from "@/features/ticket/search-params";


type HomePageProps = {
  searchParams: Promise<SearchParams>;
};

async function PublicTicketList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <TicketList searchParams={searchParamsCache.parse(await searchParams)} />);
};

const HomePage = ({ searchParams }: HomePageProps) => {
  return (
    <div className="flex-1 flex flex-col gap-y-8">
      <Heading
        title="All Tickets"
        description="Tickets by everyone in one place."
      />
      <div className="flex-1 flex flex-col items-center ">
        <Suspense fallback={<Spinner />}>
          <div className="w-full">
            <PublicTicketList searchParams={searchParams} />
          </div>
        </Suspense>
      </div>
    </div>
  );
};

export default HomePage;


