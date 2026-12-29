import { ChevronDown, Flower2, Leaf, Moon, Snowflake, Sun } from "lucide-react";
import { ClosablePanel } from "@/components/common/closable-panel";
import { Button } from "@/components/ui/button";
import { getTicksToChange, isNight } from "@/game/config/day-cycle";
import {
  getSeason,
  getSeasonTicksLeft,
  SEASONS,
  type Season,
} from "@/game/config/seasons";
import { SIMULATION_CONFIG } from "@/game/config/simulation";
import { cn } from "@/lib/utils";

const seasons: Record<
  Season,
  { label: string; effect: string; icon: typeof Sun; color: string }
> = {
  spring: {
    label: "Spring",
    effect: "Trees and bushes come back twice as fast.",
    icon: Flower2,
    color: "text-[#c9577c]",
  },
  summer: {
    label: "Summer",
    effect: "Everyone gathers faster.",
    icon: Sun,
    color: "text-[#c47a0c]",
  },
  autumn: {
    label: "Autumn",
    effect: "Farms give double food. Stock up for winter.",
    icon: Leaf,
    color: "text-[#b9551f]",
  },
  winter: {
    label: "Winter",
    effect:
      "Farms rest, berry bushes don't come back and settlers get hungry faster.",
    icon: Snowflake,
    color: "text-[#2f7f9e]",
  },
};

/** Time that a number of ticks takes at normal speed, in minutes and seconds. */
function formatTicks(ticks: number): string {
  const seconds = Math.ceil((ticks * SIMULATION_CONFIG.stepMs) / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

interface SeasonDisplayProps {
  tick: number;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/**
 * The season, the time left in it and whether it is day or night. Opens to tell
 * what each season does.
 */
export function SeasonDisplay({
  tick,
  isOpen,
  onOpenChange,
}: SeasonDisplayProps) {
  const current = getSeason(tick);
  const { label, icon: Icon, color } = seasons[current];
  const isDark = isNight(tick);
  const TimeIcon = isDark ? Moon : Sun;
  const timeColor = isDark ? "text-[#4a5fa8]" : "text-[#c47a0c]";

  return (
    <div className="relative" data-keeps-panel-open>
      <Button
        variant="ghost"
        className="gap-1.5 max-[380px]:gap-0.5 px-1.5 has-[>svg]:px-1.5 max-[380px]:has-[>svg]:px-0.5 pointer-coarse:h-10"
        aria-expanded={isOpen}
        onClick={() => onOpenChange(!isOpen)}
      >
        <Icon aria-hidden className={cn("size-4", color)} />
        {/* Phones only have room for the icon. */}
        <span className="font-medium max-[520px]:sr-only [@media(max-height:480px)]:sr-only">
          {label}
        </span>
        <span className="min-w-8 text-muted-foreground tabular-nums">
          <span className="sr-only">Time left: </span>
          {formatTicks(getSeasonTicksLeft(tick))}
        </span>
        <TimeIcon aria-hidden className={cn("size-4", timeColor)} />
        <span className="sr-only">{isDark ? "Night" : "Day"}</span>
        <ChevronDown
          aria-hidden
          className={cn(
            "size-3.5 text-muted-foreground transition-transform max-[520px]:hidden [@media(max-height:480px)]:hidden",
            isOpen && "rotate-180",
          )}
        />
      </Button>
      {isOpen && (
        <ClosablePanel
          title="Seasons"
          onClose={() => onOpenChange(false)}
          className="absolute top-full right-0 z-10 mt-3 max-h-[calc(100dvh-6rem)] w-72 max-w-none shadow-lg max-[430px]:-right-6 max-[359px]:-right-14"
        >
          <div className="flex gap-2 rounded-md border p-2">
            <TimeIcon
              aria-hidden
              className={cn("mt-0.5 size-4 shrink-0", timeColor)}
            />
            <div>
              <p className="font-medium">
                {isDark ? "Night" : "Day"}
                <span className="font-normal text-muted-foreground tabular-nums">
                  {isDark ? " · sunrise in " : " · sunset in "}
                  {formatTicks(getTicksToChange(tick))}
                </span>
              </p>
              <p className="text-xs text-muted-foreground">
                At night everyone but the robots goes home to sleep.
              </p>
            </div>
          </div>
          <ul className="grid gap-1">
            {SEASONS.map((season) => {
              const {
                label,
                effect,
                icon: SeasonIcon,
                color,
              } = seasons[season];
              const isCurrent = season === current;
              return (
                <li
                  key={season}
                  aria-current={isCurrent || undefined}
                  className={cn(
                    "flex gap-2 rounded-md p-2",
                    isCurrent && "bg-accent",
                  )}
                >
                  <SeasonIcon
                    aria-hidden
                    className={cn("mt-0.5 size-4 shrink-0", color)}
                  />
                  <div>
                    <p className="font-medium">{label}</p>
                    <p className="text-xs text-muted-foreground">{effect}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </ClosablePanel>
      )}
    </div>
  );
}
