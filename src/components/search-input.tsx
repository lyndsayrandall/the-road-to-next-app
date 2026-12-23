"use client";

import type { Route } from "next";
import { usePathname,
         useRouter,
         useSearchParams } from "next/navigation";
import { Input } from "./ui/input";

type SearchInputProps = {
  placeholder: string;
};

const SearchInput = ({ placeholder }: SearchInputProps) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  
  const currentSearch = searchParams.get("search") ?? "";

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    const params = new URLSearchParams(searchParams);

    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }

    const queryString = params.toString();
    const url = (queryString ? `${pathname}?${queryString}` : pathname) as Route; // typed routes true

    replace(url, {
      scroll: false,
    });
  };

  return <Input 
              defaultValue={currentSearch}
              placeholder={placeholder} 
              onChange={handleSearch} 
              />;
};

export { SearchInput };