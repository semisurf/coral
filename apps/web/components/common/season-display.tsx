import { ChevronDown, Flower2, Leaf, Snowflake, Sun } from "lucide-react";
import { ClosablePanel } from "@/components/common/closable-panel";
import { Button } from "@/components/ui/button";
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

interface SeasonDisplayProps {
  tick: number;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

/** The season and the time left in it. Opens to tell what each season does. */
export function SeasonDisplay({
  tick,
  isOpen,
  onOpenChange,
}: SeasonDisplayProps) {
  const current = getSeason(tick);
  const { label, icon: Icon, color } = seasons[current];
  const seconds = Math.ceil(
    (getSeasonTicksLeft(tick) * SIMULATION_CONFIG.stepMs) / 1000,
  );
  const timeLeft = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div className="relative" data-keeps-panel-open>
      <Button
        variant="ghost"
        className="gap-1.5 px-1.5 has-[>svg]:px-1.5 max-[380px]:has-[>svg]:px-0.5 pointer-coarse:h-10"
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
          {timeLeft}
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            "size-3.5 text-muted-foreground transition-transform max-[520px]:hidden",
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
