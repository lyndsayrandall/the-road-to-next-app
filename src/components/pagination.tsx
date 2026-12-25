import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

type PageAndSize = {
  page: number;
  size: number;
};

type PaginationProps = {
  pagination: PageAndSize;
  onPagination: (pagination: PageAndSize) => void;
  className?: string;
};

const Pagination = ({
  pagination,
  onPagination,
  className,
}: PaginationProps) => {
  const startOffset = pagination.page * pagination.size + 1;
  const endOffset = startOffset - 1 + pagination.size;

  // TODO
  const label = `${startOffset}-${endOffset} of X`;

  const handlePreviousPage = () => {
    onPagination({ ...pagination, page: pagination.page - 1 });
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
      // TODO
      // disabled={false}
      onClick={handleNextPage}
    >
      Next
    </Button>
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
        {previousButton}
        {nextButton}
      </div>
    </div>
  );
};

export { Pagination };
