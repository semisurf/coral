import * as React from "react";
import { cn } from "@/lib/utils";

/** Floating surface for controls and information shown over the map. */
export function Panel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="panel"
      className={cn(
        "pointer-events-auto flex items-center gap-2 rounded-xl border bg-card p-2 text-sm text-card-foreground shadow-sm",
        className,
      )}
      {...props}
    />
  );
}
