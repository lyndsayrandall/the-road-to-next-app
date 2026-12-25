"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { sortOptions,
         sortParser } from "@/features/ticket/search-params";
import { Button } from "./ui/button";
import { Select,
         SelectContent,
         SelectItem,
         SelectTrigger,
         SelectValue,} from "./ui/select";
import { Tooltip,
         TooltipContent,
         TooltipProvider,
         TooltipTrigger,} from "./ui/tooltip";

export type SortSelectOption = {
  sortKey: string;
  sortValue: string;
  label: string;
};

type SortObject = {
  sortKey: string;
  sortValue: string;
};


type SortSelectProps = {
  value: SortObject;
  onChange: (sort: SortObject) => void;
  options: SortSelectOption[];
};

const SortSelect = ({ value, onChange, options }: SortSelectProps) => {
  

  const isAscending = value.sortValue === "asc";
  const nextDirectionLabel = isAscending ? "Sort descending" : "Sort ascending";

  const handleSortKey = (sortKey: string | null) => {
    if (!sortKey) return;

    const defaultSortValue =
      options.find((option) => option.sortKey === sortKey)?.sortValue ?? "desc";

    onChange({
      sortKey,
      sortValue: value.sortValue || defaultSortValue,
    });
  };

  const handleToggleSortValue = () => {
    onChange({
      ...value,
      sortValue: isAscending ? "desc" : "asc",
    });
  };
  // did below for Base UI to handle label instead of key
  // for display after select
  const selectItems = options.map((option) => ({
              value: option.sortKey,
              label: option.label,
            }));

  return (
    <TooltipProvider>
      <div className="flex items-center gap-1">
        <Select onValueChange={handleSortKey}
                value={value.sortKey}
                items={selectItems}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.sortKey} value={option.sortKey}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleToggleSortValue}
                aria-label={nextDirectionLabel}
              />
            }
          >
            {isAscending ? (
              <ArrowUp className="h-4 w-4" />
            ) : (
              <ArrowDown className="h-4 w-4" />
            )}
          </TooltipTrigger>
          <TooltipContent>
            <p>{nextDirectionLabel}</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
};

export { SortSelect };
