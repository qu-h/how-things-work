import type { ContinuousModel, ParameterResult } from '@htw/simulation-engine/core/model';

export type Parameters = Readonly<{
  resistance: number; // kΩ
  capacitance: number; // µF
  discharge: boolean;
}>;

export const defaults = { resistance: 5, capacitance: 200, discharge: false };
export const dt = 0.01;
export const volts = 5;

export function timeConstant(p: Parameters) {
  return p.resistance * p.capacitance / 1000;
}

export function voltageAt(p: Parameters, seconds: number) {
  const exponent = -seconds / timeConstant(p);
  return volts * (p.discharge ? Math.exp(exponent) : -Math.expm1(exponent));
}

function validate(p: Parameters): ParameterResult {
  const issues = [];
  if (!Number.isInteger(p.resistance) || p.resistance < 1 || p.resistance > 10)
    issues.push({ path: ['resistance'], message: 'Expected integer 1–10 kΩ.' });
  if (p.capacitance % 100 !== 0 || p.capacitance < 100 || p.capacitance > 500 ||
      !Number.isInteger(p.capacitance))
    issues.push({ path: ['capacitance'], message: 'Expected 100–500 µF in steps of 100.' });
  if (typeof p.discharge !== 'boolean')
    issues.push({ path: ['discharge'], message: 'Expected boolean.' });
  return issues.length ? { ok: false, issues } : { ok: true };
}

function solve(parameters: Parameters, seconds: number) {
  return { parameters: { ...parameters }, seconds, tau: timeConstant(parameters),
    voltage: voltageAt(parameters, seconds) } as const;
}

type Snapshot = { parameters: Parameters; seconds: number };

export function createRcModel(): ContinuousModel<Parameters, ReturnType<typeof solve>, Snapshot> {
  let state = solve(defaults, 0);
  function load(p: Parameters, seconds: number) {
    const result = validate(p);
    if (!result.ok) throw new RangeError(result.issues[0]?.message);
    if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Invalid time');
    state = solve(p, seconds);
  }
  return {
    kind: 'continuous',
    get state() { return state; },
    init(p) { load(p, 0); },
    setParameters(p) {
      const result = validate(p);
      if (result.ok) state = solve(p, 0);
      return result;
    },
    reset() { state = solve(state.parameters, 0); },
    step(interval) {
      const next = state.seconds + interval;
      if (interval <= 0 || !Number.isFinite(next)) throw new RangeError('Invalid interval');
      state = solve(state.parameters, next);
    },
    snapshot() { return { parameters: { ...state.parameters }, seconds: state.seconds }; },
    restore(snapshot) { load(snapshot.parameters, snapshot.seconds); },
    dispose() { /* Pure model, no resources. */ },
  };
}
