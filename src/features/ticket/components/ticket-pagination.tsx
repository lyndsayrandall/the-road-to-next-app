"use client";

import { useQueryStates } from "nuqs";
import { Pagination } from "@/components/pagination";
import { paginationOptions, paginationParser } from "../search-params";


type TicketPaginationProps = {
  paginatedTicketMetadata: {
    count: number;
    hasNextPage: boolean;

  };
  className?: string;
};

const TicketPagination = (
  { paginatedTicketMetadata,className }: TicketPaginationProps) => {

  const [pagination, setPagination] = useQueryStates(
    paginationParser,
    paginationOptions
  );

  return (
    <Pagination
      pagination={pagination}
      onPagination={setPagination}
      className={className}
      paginatedMetadata={paginatedTicketMetadata}
      
    />
  );
};

export { TicketPagination };
