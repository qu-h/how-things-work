export class FixedTimestep {
  private remainder = 0;

  constructor(readonly dt = 1 / 60) {
    if (!Number.isFinite(dt) || dt <= 0) {
      throw new RangeError('Fixed timestep must be positive and finite.');
    }
  }

  reset(): void {
    this.remainder = 0;
  }

  /** Consume elapsed seconds. Returning false from step discards pending time. */
  advance(elapsed: number, step: (dt: number) => void | false): number {
    if (!Number.isFinite(elapsed) || elapsed < 0) {
      throw new RangeError('Elapsed time must be finite and nonnegative.');
    }

    // Store time in units of ticks to keep the rounding tolerance relative to dt.
    const available = this.remainder + elapsed / this.dt;
    const count = Math.floor(available + 1e-10);
    if (!Number.isSafeInteger(count)) {
      throw new RangeError('Elapsed time exceeds the supported tick count.');
    }

    this.remainder = Math.max(0, available - count);
    for (let completed = 1; completed <= count; completed += 1) {
      if (step(this.dt) === false) {
        this.reset();
        return completed;
      }
    }
    return count;
  }
}
