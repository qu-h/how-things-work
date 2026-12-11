const uint32Range = 0x1_0000_0000;

/** Mulberry32 PRNG with an explicit unsigned 32-bit state. */
export class SeededRandom {
  private state = 0;

  constructor(seed = 0) {
    this.restore(seed);
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(this.state ^ (this.state >>> 15), this.state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / uint32Range;
  }

  snapshot(): number {
    return this.state;
  }

  restore(state: number): void {
    if (!Number.isInteger(state) || state < 0 || state >= uint32Range) {
      throw new RangeError('PRNG state must be an unsigned 32-bit integer.');
    }
    this.state = state;
  }
}
