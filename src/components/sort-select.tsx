"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useQueryStates } from "nuqs";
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

type Option = {
  sortKey: string;
  sortValue: string;
  label: string;
};

type SortSelectProps = {
  options: Option[];
};

const SortSelect = ({ options }: SortSelectProps) => {
  const [sort, setSort] = useQueryStates(sortParser, sortOptions);

  const isAscending = sort.sortValue === "asc";
  const nextDirectionLabel = isAscending ? "Sort descending" : "Sort ascending";

  const handleSortKey = (sortKey: string | null) => {
    if (!sortKey) return;

    const defaultSortValue =
      options.find((option) => option.sortKey === sortKey)?.sortValue ?? "desc";

    setSort({
      sortKey,
      sortValue: sort.sortValue || defaultSortValue,
    });
  };

  const handleToggleSortValue = () => {
    setSort({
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
                value={sort.sortKey}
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
