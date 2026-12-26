import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Select,
         SelectContent,
         SelectItem, 
         SelectTrigger, 
         SelectValue } from "./ui/select";

type PageAndSize = {
  page: number;
  size: number;
};

type PaginationProps = {
  pagination: PageAndSize;
  onPagination: (pagination: PageAndSize) => void;
  className?: string;
  paginatedMetadata: {
    count: number;
    hasNextPage: boolean;
  };
};

const Pagination = ({
  pagination,
  onPagination,
  className,
  paginatedMetadata: { count, hasNextPage },
}: PaginationProps) => {
  const startOffset = pagination.page * pagination.size + 1;
  const endOffset = startOffset - 1 + pagination.size;
  const actualEndOffset = Math.min(endOffset, count);

  let label = '';

  if (count === 0) {
    label = '0 of 0';
  } else if (startOffset === actualEndOffset) {
    label = `${count} of ${count}`;
  } else {
    label = `${startOffset}-${actualEndOffset} of ${count}`;
  }

  const handlePreviousPage = () => {
    onPagination({ ...pagination, page: pagination.page - 1 });
  };

  const handleChangeSize = (size: string | null) => {
    if (!size) return;

    onPagination({
      page: 0,
      size: Number(size),
    });
  };

  const handleNextPage = () => {
    onPagination({ ...pagination, page: pagination.page + 1 });
  };

  const previousButton = (
    <Button
      variant="outline"
      size="sm"
      disabled={pagination.page < 1}
      onClick={handlePreviousPage}
    >
      Previous
    </Button>
  );

  const nextButton = (
    <Button
      variant="outline"
      size="sm"
      disabled={!hasNextPage}
      onClick={handleNextPage}
    >
      Next
    </Button>
  );

  const sizeButton = (
    <Select
      onValueChange={handleChangeSize}
      value={pagination.size.toString()}
    >
      <SelectTrigger
        size="sm"
        className="h-8"
        render={<Button variant="outline" size="sm" />}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="3">3</SelectItem>
        <SelectItem value="5">5</SelectItem>
        <SelectItem value="10">10</SelectItem>
        <SelectItem value="25">25</SelectItem>
        <SelectItem value="50">50</SelectItem>
        <SelectItem value="100">100</SelectItem>
      </SelectContent>
    </Select>
  );

  return (
    <div
      className={cn(
        "w-full rounded-xl border border-border",
        "bg-card text-card-foreground shadow-sm",
        "px-4 py-2.5 flex items-center justify-between gap-x-2",
        className
      )}
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="flex gap-x-2">
        {sizeButton}
        {previousButton}
        {nextButton}
      </div>
    </div>
  );
};

export { Pagination };
