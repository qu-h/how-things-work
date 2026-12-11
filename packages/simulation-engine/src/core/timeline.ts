import { FixedTimestep } from './fixed-timestep';
import type { ParameterResult, SimulationModel } from './model';

export interface TimelineOptions {
  /** Simulation tick size or interval between scripted steps, in seconds. */
  readonly dt?: number;
  /** Inclusive final position, when the simulation has a defined end. */
  readonly lastStep?: number;
}

/** Playback and deterministic navigation for one initialized model. */
export class Timeline<Params, State, Snapshot> {
  private readonly clock: FixedTimestep;
  private readonly lastStep: number;
  private baseline: Snapshot;
  private first = 0;
  private current = 0;
  private rate = 1;
  private playing = false;
  private disposed = false;

  constructor(
    private readonly model: SimulationModel<Params, State, Snapshot>,
    { dt, lastStep = Number.MAX_SAFE_INTEGER }: TimelineOptions = {},
  ) {
    if (!Number.isSafeInteger(lastStep) || lastStep < 0) {
      throw new RangeError('Last step must be a nonnegative safe integer.');
    }
    this.clock = new FixedTimestep(dt ?? (model.kind === 'continuous' ? 1 / 60 : 1));
    this.lastStep = lastStep;
    this.baseline = model.snapshot();
  }

  get state(): State {
    return this.model.state;
  }

  get position(): number {
    return this.current;
  }

  get firstStep(): number {
    return this.first;
  }

  get isPlaying(): boolean {
    return this.playing;
  }

  get speed(): number {
    return this.rate;
  }

  setSpeed(speed: number): void {
    this.ensureActive();
    if (!Number.isFinite(speed) || speed <= 0) {
      throw new RangeError('Playback speed must be positive and finite.');
    }
    this.rate = speed;
  }

  play(): void {
    this.ensureActive();
    this.playing = this.current < this.lastStep;
  }

  pause(): void {
    this.ensureActive();
    this.playing = false;
  }

  /** Consume wall-clock seconds since the preceding playback frame. */
  tick(elapsed: number): number {
    this.ensureActive();
    if (!this.playing) return 0;
    return this.clock.advance(elapsed * this.rate, () => {
      this.advanceOne();
      if (!this.playing) return false;
    });
  }

  stepForward(): void {
    this.seek(Math.min(this.lastStep, this.current + 1));
  }

  stepBack(): void {
    this.seek(Math.max(this.first, this.current - 1));
  }

  seek(position: number): void {
    this.ensureActive();
    if (!Number.isSafeInteger(position) || position < this.first || position > this.lastStep) {
      throw new RangeError('Seek position is outside the current timeline.');
    }
    this.pause();
    this.clock.reset();

    if (position < this.current) {
      this.model.restore(this.baseline);
      this.current = this.first;
    }
    if (position > this.current && this.model.kind === 'step-based') {
      this.model.stepTo(position);
      this.current = position;
      return;
    }
    while (this.current < position) this.advanceOne();
  }

  replay(): void {
    this.seek(this.first);
    this.play();
  }

  reset(): void {
    this.pause();
    this.model.reset();
    this.current = 0;
    this.recordBaseline();
  }

  setParameters(parameters: Params): ParameterResult {
    this.ensureActive();
    const result = this.model.setParameters(parameters);
    if (result.ok) this.recordBaseline();
    return result;
  }

  dispose(): void {
    if (this.disposed) return;
    this.playing = false;
    this.disposed = true;
    this.model.dispose();
  }

  private advanceOne(): void {
    const next = this.current + 1;
    if (this.model.kind === 'continuous') this.model.step(this.clock.dt);
    else this.model.stepTo(next);
    this.current = next;
    if (next === this.lastStep) this.playing = false;
  }

  private recordBaseline(): void {
    this.baseline = this.model.snapshot();
    this.first = this.current;
    this.clock.reset();
  }

  private ensureActive(): void {
    if (this.disposed) throw new Error('Timeline has been disposed.');
  }
}
