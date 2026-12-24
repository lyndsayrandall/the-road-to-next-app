"use client";

import { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

type Option = {
  value: string;
  label: string;
};

type SortSelectProps = {
  defaultValue?: string;
  options: Option[];
};

const SortSelect = ({ defaultValue, options }: SortSelectProps) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const handleSort = (value: string | null) => {
    const params = new URLSearchParams(searchParams);

    if (!value || value === defaultValue) {
      params.delete("sort");
    } else {
      params.set("sort", value);
    }

    const query = params.toString();
    const url = (query ? `${pathname}?${query}` : pathname) as Route;

    replace(url, { scroll: false });
  };

  return (
    <Select
      onValueChange={handleSort}
      value={searchParams.get("sort")?.toString() || defaultValue}
    >
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export { SortSelect };
