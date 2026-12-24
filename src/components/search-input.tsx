"use client";

import { LucideSearch, LucideX } from "lucide-react";
import { useQueryState } from "nuqs";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { searchParser } from "@/features/ticket/search-params"; 
import { Input } from "./ui/input";

type SearchInputProps = {
  placeholder: string;
};

const SearchInput = ({ placeholder }: SearchInputProps) => {
  const [search, setSearch] = useQueryState("search", searchParser);
  const [value, setValue] = useState(search);

  const updateUrl = useDebouncedCallback((term: string) => {
    setSearch(term);
  }, 250);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setValue(nextValue);
    updateUrl(nextValue);
  };

  const handleClear = () => {
    setValue("");
    updateUrl.cancel();
    setSearch("");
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
