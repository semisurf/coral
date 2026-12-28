import * as React from "react";
import { X } from "lucide-react";
import { IconButton } from "@/components/common/icon-button";
import { Panel } from "@/components/common/panel";
import { cn } from "@/lib/utils";

interface ClosablePanelProps {
  title: string;
  className?: string;
  children: React.ReactNode;
  onClose: () => void;
}

/** Panel with a title and a close button. */
export function ClosablePanel({
  title,
  className,
  children,
  onClose,
}: ClosablePanelProps) {
  return (
    <Panel className={cn("flex-col items-stretch gap-2 p-3", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">{title}</h2>
        <IconButton
          label="Close"
          tooltipSide="left"
          size="icon-sm"
          onClick={onClose}
        >
          <X />
        </IconButton>
      </div>
      {children}
    </Panel>
  );
}
