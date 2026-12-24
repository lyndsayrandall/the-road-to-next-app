"use client";

import {LucideSearch,
        LucideX } from "lucide-react";
import type { Route } from "next";
import { usePathname,
         useRouter,
         useSearchParams } from "next/navigation";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { Input } from "./ui/input";

type SearchInputProps = {
  placeholder: string;
};

const SearchInput = ({ placeholder }: SearchInputProps) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const [value, setValue] = useState(searchParams.get("search") ?? "");

  const updateUrl = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams);

    if (term) {
      params.set("search", term);
    } else {
      params.delete("search");
    }

    const queryString = params.toString();
    const url = (queryString ? `${pathname}?${queryString}` : pathname) as Route;

    replace(url, { scroll: false });
  }, 250);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setValue(nextValue);
    updateUrl(nextValue);
  };

  const handleClear = () => {
    setValue("");
    updateUrl.cancel(); // Cancel any pending debounced update
    const params = new URLSearchParams(searchParams);
    params.delete("search");

    const queryString = params.toString();
    const url = (queryString ? `${pathname}?${queryString}` : pathname) as Route;

    replace(url, { scroll: false });
  };

  return (
    <div className="relative flex items-center">
      <LucideSearch className="text-muted-foreground pointer-events-none absolute left-3 h-4 w-4" />
      <Input
        value={value}
        placeholder={placeholder}
        onChange={handleChange}
        className="px-9"
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="text-muted-foreground hover:text-foreground absolute right-3"
        >
          <LucideX className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export { SearchInput };
