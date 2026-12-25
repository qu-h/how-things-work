import type { ParameterResult, StepBasedModel } from '@htw/simulation-engine/core/model';

export type Parameters = Readonly<{
  voltage: number;
  r1: number;
  r2: number;
  r3: number;
  parallel: boolean;
  third: boolean;
}>;

type Snapshot = { readonly parameters: Parameters; readonly step: number };

function validate(p: Parameters): ParameterResult {
  const issues = [];
  if (!Number.isInteger(p.voltage) || p.voltage < 0 || p.voltage > 24) {
    issues.push({ path: ['voltage'], message: 'Expected 0–24 whole volts.' });
  }
  for (const key of ['r1', 'r2', 'r3'] as const) {
    const r = p[key];
    if (!Number.isInteger(r) || r < 10 || r > 1000 || r % 10 !== 0) {
      issues.push({ path: [key], message: 'Expected 10–1000 Ω in steps of 10 Ω.' });
    }
  }
  for (const key of ['parallel', 'third'] as const) {
    if (typeof p[key] !== 'boolean') issues.push({ path: [key], message: 'Expected boolean.' });
  }
  return issues.length ? { ok: false, issues } : { ok: true };
}

function solve(p: Parameters, step: number) {
  const values = p.third ? [p.r1, p.r2, p.r3] : [p.r1, p.r2];
  const equivalent = p.parallel
    ? 1 / values.reduce((sum, r) => sum + 1 / r, 0)
    : values.reduce((sum, r) => sum + r, 0);
  const total = p.voltage / equivalent;
  const resistors = values.map(resistance => ({
    resistance,
    current: p.parallel ? p.voltage / resistance : total,
    drop: p.parallel ? p.voltage : total * resistance,
  }));
  return { parameters: { ...p }, step, equivalent, total, resistors } as const;
}

export type CircuitState = ReturnType<typeof solve>;

export function createCircuitModel(): StepBasedModel<Parameters, CircuitState, Snapshot> {
  let state = solve({ voltage: 6, r1: 100, r2: 200, r3: 300, parallel: false, third: false }, 0);

  function load(parameters: Parameters, step: number) {
    if (!Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid step');
    const result = validate(parameters);
    if (!result.ok) throw new RangeError(result.issues[0]?.message);
    state = solve(parameters, step);
  }

  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { load(p, 0); },
    // Steady DC readings are independent of the observation step.
    stepTo(step) { load(state.parameters, step); },
    reset() { load(state.parameters, 0); },
    snapshot() { return { parameters: { ...state.parameters }, step: state.step }; },
    restore({ parameters, step }) { load(parameters, step); },
    setParameters(p) {
      const result = validate(p);
      if (result.ok) state = solve(p, state.step);
      return result;
    },
    dispose() { /* No external resources. */ },
  };
}
