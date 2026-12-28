import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface IconButtonProps extends Omit<
  React.ComponentProps<typeof Button>,
  "aria-label"
> {
  /** Shown in the tooltip and read by screen readers. */
  label: string;
  tooltipSide?: React.ComponentProps<typeof TooltipContent>["side"];
}

/** Button that shows only an icon, with its label in a tooltip. */
export function IconButton({
  label,
  tooltipSide,
  variant = "ghost",
  size = "icon",
  className,
  ...props
}: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          aria-label={label}
          variant={variant}
          size={size}
          // Fingers need a larger target than a mouse.
          className={cn(
            "pointer-coarse:min-h-10 min-[360px]:pointer-coarse:min-w-10",
            className,
          )}
          {...props}
        />
      </TooltipTrigger>
      <TooltipContent side={tooltipSide} sideOffset={6}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
