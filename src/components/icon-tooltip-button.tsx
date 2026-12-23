"use client";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type IconTooltipButtonProps = React.ComponentProps<typeof Button> & {
  label: string;
  side?: React.ComponentProps<typeof TooltipContent>["side"];
};

export function IconTooltipButton({
  label,
  side = "top",
  children,
  ...buttonProps
}: IconTooltipButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            aria-label={label}
            {...buttonProps}
          >
            {children}
          </Button>
        }
      />
      <TooltipContent side={side}>{label}</TooltipContent>
    </Tooltip>
  );
}
