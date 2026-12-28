import * as React from "react";
import { X } from "lucide-react";
import { IconButton } from "@/components/common/icon-button";
import { Panel } from "@/components/common/panel";

interface DetailsPanelProps {
  title: string;
  /** Label and value pairs. */
  details: readonly (readonly [label: string, value: React.ReactNode])[];
  children?: React.ReactNode;
  onClose: () => void;
}

/** Panel that describes the current selection. */
export function DetailsPanel({
  title,
  details,
  children,
  onClose,
}: DetailsPanelProps) {
  return (
    <Panel className="w-56 flex-col items-stretch gap-1 p-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">{title}</h2>
        <IconButton
          label="Clear selection"
          tooltipSide="left"
          size="icon-sm"
          onClick={onClose}
        >
          <X />
        </IconButton>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 [&_dd]:text-right [&_dt]:text-muted-foreground">
        {details.map(([label, value]) => (
          <React.Fragment key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </React.Fragment>
        ))}
      </dl>
      {children}
    </Panel>
  );
}
