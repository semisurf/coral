export interface Random {
  /** Returns a number from 0 (inclusive) to 1 (exclusive). */
  next(): number;
  /** Returns an integer from min to max, both inclusive. */
  integer(min: number, max: number): number;
}

/** FNV-1a hash, used to turn a text seed into a 32-bit number. */
function hashSeed(seed: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < seed.length; index++) {
    hash = Math.imul(hash ^ seed.charCodeAt(index), 0x01000193);
  }
  return hash >>> 0;
}

/** Mulberry32 generator: the same seed always gives the same sequence. */
export function createRandom(seed: string): Random {
  let state = hashSeed(seed);

  function next(): number {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  return {
    next,
    integer(min, max) {
      if (!Number.isInteger(min) || !Number.isInteger(max) || min > max) {
        throw new RangeError("integer needs whole numbers with min <= max");
      }
      return min + Math.floor(next() * (max - min + 1));
    },
  };
}
