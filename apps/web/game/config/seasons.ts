import type { ObjectType } from "./starter-map";

export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;
export type Season = (typeof SEASONS)[number];

/** Length of each season: five minutes at normal speed. */
export const SEASON_TICKS = 3000;

interface SeasonEffects {
  /** How fast plants come back, where 1 is normal and 0 is not at all. */
  readonly treeGrowth: number;
  readonly bushGrowth: number;
  /** Ticks saved on every piece that a unit gathers. */
  readonly gatherTicksSaved: number;
  /** Food from one harvest of a farm. */
  readonly harvest: number;
  /** Ticks in which a settler loses one point of satiety. */
  readonly ticksPerHunger: number;
}

const usual: SeasonEffects = {
  treeGrowth: 1,
  bushGrowth: 1,
  gatherTicksSaved: 0,
  harvest: 1,
  ticksPerHunger: 30,
};

/** What each season changes, for every civilisation alike. */
export const SEASON_EFFECTS: Readonly<Record<Season, SeasonEffects>> = {
  spring: { ...usual, treeGrowth: 2, bushGrowth: 2 },
  summer: { ...usual, gatherTicksSaved: 1 },
  autumn: { ...usual, harvest: 2 },
  winter: { ...usual, bushGrowth: 0, harvest: 0, ticksPerHunger: 20 },
};

/** The season follows from the clock alone. A new world starts in spring. */
export function getSeason(tick: number): Season {
  return SEASONS[Math.floor(tick / SEASON_TICKS) % SEASONS.length];
}

export function getSeasonTicksLeft(tick: number): number {
  return SEASON_TICKS - (tick % SEASON_TICKS);
}

function getGrowth(type: ObjectType, season: Season): number {
  const { treeGrowth, bushGrowth } = SEASON_EFFECTS[season];
  if (type === "bush") return bushGrowth;
  return type === "tree-pine" || type === "tree-round" ? treeGrowth : 1;
}

/** When something that runs out now is back, through the seasons until then. */
export function getRegrownTick(
  type: ObjectType,
  tick: number,
  regrowTicks: number,
): number {
  let now = tick;
  let left = regrowTicks;
  for (;;) {
    const growth = getGrowth(type, getSeason(now));
    const seasonLeft = getSeasonTicksLeft(now);
    if (growth * seasonLeft >= left) return now + Math.ceil(left / growth);
    left -= growth * seasonLeft;
    now += seasonLeft;
  }
}
