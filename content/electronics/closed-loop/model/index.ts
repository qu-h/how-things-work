import type { ParameterResult, StepBasedModel } from '@htw/simulation-engine/core/model';

export const LAMP_RESISTANCE = 30; // Ω, held constant for this lesson
const MAX_VOLTAGE = 9;

export type WireCut = 'none' | 'supply' | 'return';
export type Gap = 'switch' | 'supply' | 'return';

export interface LoopParameters {
  readonly voltage: number;
  readonly closed: boolean;
  readonly cut: WireCut;
}

export interface LoopState extends LoopParameters {
  readonly step: number;
  /** Every break in the loop. The loop is closed only when this is empty. */
  readonly gaps: readonly Gap[];
  readonly current: number; // A
  readonly power: number; // W, in the lamp
  readonly brightness: number; // 0–1, relative to lamp power at the highest voltage
  /** Volts across the break. Null when several breaks share the source voltage in unknown proportion. */
  readonly gapVoltage: number | null;
}

type Snapshot = LoopParameters & { readonly step: number };

export function isWireCut(value: unknown): value is WireCut {
  return value === 'none' || value === 'supply' || value === 'return';
}

function solve({ voltage, closed, cut }: LoopParameters, step: number): LoopState {
  const gaps: Gap[] = [];
  if (cut === 'supply') gaps.push(cut);
  if (!closed) gaps.push('switch');
  if (cut === 'return') gaps.push(cut);
  const current = gaps.length ? 0 : voltage / LAMP_RESISTANCE;
  return {
    voltage, closed, cut, step, gaps, current,
    power: current * current * LAMP_RESISTANCE,
    brightness: (current * LAMP_RESISTANCE / MAX_VOLTAGE) ** 2,
    // Without current the lamp drops 0 V, so a single gap takes the whole source voltage.
    gapVoltage: gaps.length > 1 ? null : gaps.length ? voltage : 0,
  };
}

function validate({ voltage, closed, cut }: LoopParameters): ParameterResult {
  const issues = [];
  if (!Number.isInteger(voltage) || voltage < 1 || voltage > MAX_VOLTAGE) {
    issues.push({ path: ['voltage'], message: `Expected whole volts from 1 to ${MAX_VOLTAGE}.` });
  }
  if (typeof closed !== 'boolean') {
    issues.push({ path: ['closed'], message: 'Expected a boolean switch state.' });
  }
  if (!isWireCut(cut)) {
    issues.push({ path: ['cut'], message: 'Expected none, supply or return.' });
  }
  return issues.length ? { ok: false, issues } : { ok: true };
}

// Steady DC state. Steps only mark observations.
export function createLoopModel(): StepBasedModel<LoopParameters, LoopState, Snapshot> {
  let state = solve({ voltage: 6, closed: false, cut: 'none' }, 0);

  function load(parameters: LoopParameters, step: number) {
    if (!Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid step');
    const result = validate(parameters);
    if (!result.ok) throw new RangeError(result.issues[0]?.message);
    state = solve(parameters, step);
  }

  return {
    kind: 'step-based',
    get state() { return state; },
    init(parameters) { load(parameters, 0); },
    stepTo(step) { load(state, step); },
    reset() { load(state, 0); },
    snapshot() {
      const { voltage, closed, cut, step } = state;
      return { voltage, closed, cut, step };
    },
    restore(snapshot) { load(snapshot, snapshot.step); },
    setParameters(parameters) {
      const result = validate(parameters);
      if (result.ok) state = solve(parameters, state.step);
      return result;
    },
    dispose() { /* No external resources. */ },
  };
}
