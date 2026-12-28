import { ChevronDown, Flower2, Leaf, Snowflake, Sun } from "lucide-react";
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

/** The season and the time left in it. Opens to tell what each season does. */
export function SeasonDisplay({ tick }: { tick: number }) {
  const current = getSeason(tick);
  const { label, icon: Icon, color } = seasons[current];
  const seconds = Math.ceil(
    (getSeasonTicksLeft(tick) * SIMULATION_CONFIG.stepMs) / 1000,
  );
  const timeLeft = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <details className="group relative">
      <summary className="flex h-9 cursor-pointer list-none items-center gap-1.5 rounded-md px-1.5 hover:bg-accent [&::-webkit-details-marker]:hidden">
        <Icon aria-hidden className={cn("size-4", color)} />
        {/* Small phones only have room for the icon. */}
        <span className="font-medium max-[430px]:sr-only">{label}</span>
        <span className="min-w-8 text-muted-foreground tabular-nums">
          <span className="sr-only">Time left: </span>
          {timeLeft}
        </span>
        <ChevronDown
          aria-hidden
          className="size-3.5 text-muted-foreground transition-transform group-open:rotate-180 max-[430px]:hidden"
        />
      </summary>
      <ul className="absolute top-full right-0 z-10 mt-3 grid w-72 gap-1 rounded-xl border bg-card p-2 shadow-lg">
        {SEASONS.map((season) => {
          const { label, effect, icon: SeasonIcon, color } = seasons[season];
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
    </details>
  );
}
