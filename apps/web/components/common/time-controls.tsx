import { Pause, Play } from "lucide-react";
import { IconButton } from "@/components/common/icon-button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface TimeControlsProps {
  isPaused: boolean;
  speed: number;
  speeds: readonly number[];
  disabled?: boolean;
  onPausedChange: (isPaused: boolean) => void;
  onSpeedChange: (speed: number) => void;
}

/** Pause button and speed picker. */
export function TimeControls({
  isPaused,
  speed,
  speeds,
  disabled,
  onPausedChange,
  onSpeedChange,
}: TimeControlsProps) {
  return (
    <div className="flex items-center gap-2 max-[430px]:gap-1 max-[359px]:gap-0.5">
      <IconButton
        label={isPaused ? "Resume" : "Pause"}
        tooltipSide="bottom"
        variant="default"
        disabled={disabled}
        onClick={() => onPausedChange(!isPaused)}
      >
        {isPaused ? <Play /> : <Pause />}
      </IconButton>
      <ToggleGroup
        type="single"
        variant="outline"
        aria-label="Speed"
        disabled={disabled}
        value={String(speed)}
        onValueChange={(value) => {
          // Empty when the active speed is pressed again, which changes nothing.
          if (value) onSpeedChange(Number(value));
        }}
      >
        {speeds.map((option) => (
          <ToggleGroupItem
            key={option}
            value={String(option)}
            className="max-[430px]:px-2 max-[359px]:px-1 pointer-coarse:h-10"
          >
            {option}×
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
