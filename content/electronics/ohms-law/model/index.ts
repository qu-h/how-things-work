import type { ParameterResult, StepBasedModel } from '@htw/simulation-engine/core/model';

export interface OhmParameters {
  readonly voltage: number;
  readonly resistance: number;
  readonly closed: boolean;
}

export interface OhmState extends OhmParameters {
  readonly step: number;
  readonly current: number; // A
  readonly power: number; // W
}

const defaults = { voltage: 5, resistance: 100, closed: true };

function solve({ voltage, resistance, closed }: OhmParameters, step: number): OhmState {
  const current = closed ? voltage / resistance : 0;
  return { voltage, resistance, closed, step, current, power: voltage * current };
}

function validate({ voltage, resistance, closed }: OhmParameters): ParameterResult {
  const issues = [];
  if (!Number.isInteger(voltage) || voltage < 0 || voltage > 24) {
    issues.push({ path: ['voltage'], message: 'Expected whole volts from 0 to 24.' });
  }
  if (resistance < 10 || resistance > 1000 || resistance % 10 !== 0) {
    issues.push({ path: ['resistance'], message: 'Expected 10–1000 Ω in steps of 10 Ω.' });
  }
  if (typeof closed !== 'boolean') {
    issues.push({ path: ['closed'], message: 'Expected a boolean switch state.' });
  }
  return issues.length ? { ok: false, issues } : { ok: true };
}

// A steady-state circuit has no transient response. Steps only mark observations.
export function createOhmModel(): StepBasedModel<OhmParameters, OhmState, OhmState> {
  let state = solve(defaults, 0);

  function restoreAt(parameters: OhmParameters, step: number) {
    if (!Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid step');
    const result = validate(parameters);
    if (!result.ok) throw new RangeError(result.issues[0]?.message);
    state = solve(parameters, step);
  }

  return {
    kind: 'step-based',
    get state() { return state; },
    init(parameters) { restoreAt(parameters, 0); },
    stepTo(step) { restoreAt(state, step); },
    reset() { restoreAt(state, 0); },
    snapshot() { return { ...state }; },
    restore(snapshot) { restoreAt(snapshot, snapshot.step); },
    setParameters(parameters) {
      const result = validate(parameters);
      if (result.ok) state = solve(parameters, state.step);
      return result;
    },
    dispose() { /* No external resources. */ },
  };
}
