export interface ParameterIssue {
  readonly path: readonly (string | number)[];
  readonly message: string;
}

export type ParameterResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly issues: readonly ParameterIssue[] };

interface ModelLifecycle<Params, State, Snapshot> {
  /** Current view of the simulation. Previously published states must stay stable. */
  readonly state: State;
  /** Initialize from validated initial parameters and a deterministic seed. */
  init(parameters: Params, seed?: number): void;
  /** Return to step zero using the current parameters and original seed. */
  reset(): void;
  /** Validate the complete candidate before applying it. Failure leaves the model unchanged. */
  setParameters(parameters: Params): ParameterResult;
  /** Capture independent state, including parameters and any PRNG state required for replay. */
  snapshot(): Snapshot;
  /** Restore without retaining mutable references to the supplied snapshot. */
  restore(snapshot: Snapshot): void;
  dispose(): void;
}

export interface ContinuousModel<Params, State, Snapshot>
  extends ModelLifecycle<Params, State, Snapshot> {
  readonly kind: 'continuous';
  /** Advance by a fixed interval in seconds. */
  step(dt: number): void;
}

export interface StepBasedModel<Params, State, Snapshot>
  extends ModelLifecycle<Params, State, Snapshot> {
  readonly kind: 'step-based';
  /** Advance to an absolute nonnegative integer step. Timeline handles backwards travel. */
  stepTo(step: number): void;
}

export type SimulationModel<Params, State, Snapshot> =
  | ContinuousModel<Params, State, Snapshot>
  | StepBasedModel<Params, State, Snapshot>;
