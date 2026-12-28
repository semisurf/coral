import { Minus, Plus } from "lucide-react";
import { IconButton } from "@/components/common/icon-button";
import { Panel } from "@/components/common/panel";
import { cn } from "@/lib/utils";

interface ZoomControlsProps {
  className?: string;
  disabled?: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export function ZoomControls({
  className,
  disabled,
  onZoomIn,
  onZoomOut,
}: ZoomControlsProps) {
  return (
    <Panel
      role="group"
      aria-label="Zoom"
      className={cn("flex-col gap-1 p-1", className)}
    >
      <IconButton
        label="Zoom in"
        tooltipSide="left"
        disabled={disabled}
        onClick={onZoomIn}
      >
        <Plus />
      </IconButton>
      <IconButton
        label="Zoom out"
        tooltipSide="left"
        disabled={disabled}
        onClick={onZoomOut}
      >
        <Minus />
      </IconButton>
    </Panel>
  );
}
