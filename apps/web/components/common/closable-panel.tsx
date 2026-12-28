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

/** Panel with a title and a close button. Scrolls when the screen is short. */
export function ClosablePanel({
  title,
  className,
  children,
  onClose,
}: ClosablePanelProps) {
  return (
    <Panel
      className={cn(
        // Leaves room for the bar above.
        "max-h-[calc(100dvh-6rem)] max-w-full flex-col items-stretch gap-2 p-3",
        className,
      )}
    >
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
      {/* The padding keeps focus rings from being cut off. */}
      <div className="-m-1 flex min-h-0 flex-col gap-2 overflow-y-auto overscroll-contain p-1">
        {children}
      </div>
    </Panel>
  );
}
