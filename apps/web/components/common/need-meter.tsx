import { MAX_NEED } from "@/game/config/units";
import { cn } from "@/lib/utils";

interface NeedMeterProps {
  label: string;
  value: number;
  /** Colour of the filled part. */
  className: string;
}

/** Bar for a settler's hunger or a robot's charge. */
export function NeedMeter({ label, value, className }: NeedMeterProps) {
  return (
    <span className="flex h-full items-center gap-2">
      <span
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={MAX_NEED}
        aria-valuenow={value}
        className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
      >
        <span
          className={cn("block h-full rounded-full", className)}
          style={{ width: `${(value / MAX_NEED) * 100}%` }}
        />
      </span>
      <span className="w-7 tabular-nums">{value}</span>
    </span>
  );
}
