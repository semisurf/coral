/** Length of a whole day: two and a half minutes at normal speed. */
export const DAY_TICKS = 1500;
/** The rest of the day is night. */
const NIGHT_START = 1000;

const getHour = (tick: number) => tick % DAY_TICKS;

/** Day and night follow from the clock alone. A new world starts at sunrise. */
export function isNight(tick: number): boolean {
  return getHour(tick) >= NIGHT_START;
}

/** Ticks until the sun rises or sets. */
export function getTicksToChange(tick: number): number {
  return (isNight(tick) ? DAY_TICKS : NIGHT_START) - getHour(tick);
}

export interface Light {
  /** Colour laid over the world, and how strong it is. */
  readonly color: number;
  readonly alpha: number;
  /** How bright lamps shine, from 0 by day to 1 at night. */
  readonly lamps: number;
}

interface LightAt extends Light {
  readonly at: number;
}

const SUNRISE = { color: 0xf6b56b, alpha: 0.18, lamps: 0 };
const SUNSET = { color: 0xf08a4b, alpha: 0.28, lamps: 0.6 };
const NIGHT = { color: 0x0b1e4a, alpha: 0.55, lamps: 1 };

/** The light changes evenly from each of these moments to the next. */
const lights: readonly LightAt[] = [
  { at: 0, ...SUNRISE },
  { at: 80, ...SUNRISE, alpha: 0 },
  { at: 860, ...SUNSET, alpha: 0, lamps: 0 },
  { at: 980, ...SUNSET },
  { at: 1080, ...NIGHT },
  { at: 1380, ...NIGHT },
  { at: DAY_TICKS, ...SUNRISE },
];

const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share;

function mixColors(from: number, to: number, share: number): number {
  const channel = (shift: number) =>
    Math.round(mix((from >> shift) & 0xff, (to >> shift) & 0xff, share)) <<
    shift;
  return channel(16) | channel(8) | channel(0);
}

/** The light at a moment, which can lie between two ticks. */
export function getLight(tick: number): Light {
  const hour = getHour(tick);
  const next = lights.findIndex(({ at }) => at > hour);
  const [from, to] = [lights[next - 1], lights[next]];
  const share = (hour - from.at) / (to.at - from.at);
  return {
    color: mixColors(from.color, to.color, share),
    alpha: mix(from.alpha, to.alpha, share),
    lamps: mix(from.lamps, to.lamps, share),
  };
}
