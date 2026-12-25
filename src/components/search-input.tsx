"use client";

import { LucideSearch, LucideX } from "lucide-react";
import { useState } from "react";
import { useDebouncedCallback } from "use-debounce";
import { cn } from "@/lib/utils";
import { Input } from "./ui/input";

type SearchInputProps = {
  value: string;
  onChange:(value:string) => void;
  placeholder: string;
};

const SearchInput = ({ value, onChange, placeholder }: SearchInputProps) => {
  const [localValue, setLocalValue] = useState(value);

  const handleDebouncedChange = useDebouncedCallback((term: string) => {
    onChange(term);
  }, 250);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setLocalValue(nextValue);
    handleDebouncedChange(nextValue);
  };

  const handleClear = () => {
    setLocalValue("");
    handleDebouncedChange.cancel();
    onChange("");
  };

  return (
    <div className="relative flex items-center">
      <LucideSearch className={cn("text-muted-foreground ",
                            " pointer-events-none absolute left-3 h-4 w-4")} />
      <Input
        value={value}
        placeholder={placeholder}
        onChange={handleChange}
        className="px-9"
      />
      {localValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className={cn("text-muted-foreground ",
                        "hover:text-foreground absolute right-3")}
        >
          <LucideX className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export { SearchInput };
