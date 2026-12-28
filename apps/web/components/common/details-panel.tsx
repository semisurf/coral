import * as React from "react";
import { ClosablePanel } from "@/components/common/closable-panel";

interface DetailsPanelProps {
  title: string;
  /** Label and value pairs. */
  details?: readonly (readonly [label: string, value: React.ReactNode])[];
  /** Tells the player what they can do next. */
  hint?: string;
  onClose: () => void;
}

/** Panel that describes the current selection. */
export function DetailsPanel({
  title,
  details = [],
  hint,
  onClose,
}: DetailsPanelProps) {
  return (
    <ClosablePanel title={title} onClose={onClose} className="w-56">
      {details.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 [&_dd]:text-right [&_dt]:text-muted-foreground">
          {details.map(([label, value]) => (
            <React.Fragment key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </React.Fragment>
          ))}
        </dl>
      )}
      {hint && <p className="text-muted-foreground">{hint}</p>}
    </ClosablePanel>
  );
}
