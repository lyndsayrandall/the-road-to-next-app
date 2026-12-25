"use client";

import { useQueryStates } from "nuqs";
import { SortSelect, SortSelectOption } from "@/components/sort-select";
import {
  paginationOptions,
  paginationParser,
  sortOptions,
  sortParser,
} from "../search-params";

type TicketSortSelectProps = {
  options: SortSelectOption[];
};

const TicketSortSelect = ({ options }: TicketSortSelectProps) => {
  const [sort, setSort] = useQueryStates(sortParser, sortOptions);
  const [, setPagination] = useQueryStates(
    paginationParser,
    paginationOptions
  );

  const handleSort = (value: typeof sort) => {
    setSort(value);
    setPagination({ page: 0 });
  };

  return <SortSelect value={sort} onChange={handleSort} options={options} />;
};

export { TicketSortSelect };
