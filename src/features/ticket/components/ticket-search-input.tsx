"use client";



import { useQueryState ,useQueryStates } from "nuqs";
import { SearchInput } from "@/components/search-input";
import { paginationOptions,
         paginationParser,
         searchParser } from "../search-params";

type SearchInputProps = {
  placeholder: string;
};

const TicketSearchInput = ({ placeholder }: SearchInputProps) => {
  const [search, setSearch] = useQueryState("search", searchParser);
  const [, setPagination] = useQueryStates(
    paginationParser,
    paginationOptions
  );


    const handleSearch = (value: string) => {
    setSearch(value);
    setPagination({ page: 0 });
  };

  return (
    <SearchInput
      value={search}
      onChange={handleSearch}
      placeholder={placeholder}
    />
  );
};

export { TicketSearchInput };