import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export interface Timing { r: number; c: number; second: number }
export const dt = 0.01;
const supply = 6;

// The 555's three equal resistors set the two comparator references.
const divider = solveCircuit({ ground: '0', nodes: ['v', 'upper', 'lower'], elements: [
  { kind: 'voltage', id: 'source', a: 'v', b: '0', volts: supply },
  { kind: 'resistor', id: 'a', a: 'v', b: 'upper', ohms: 5000 },
  { kind: 'resistor', id: 'b', a: 'upper', b: 'lower', ohms: 5000 },
  { kind: 'resistor', id: 'd', a: 'lower', b: '0', ohms: 5000 },
] });
if (!divider.converged) throw new Error('555 reference divider failed');
export const upper = divider.voltages.upper!;
export const lower = divider.voltages.lower!;

// Closed-form RC segments avoid rounding each switching edge to a playback tick.
export function pulse(p: Timing) {
  const tau = p.r * p.c / 1000; // kΩ × µF → seconds
  const high = tau * Math.log(supply / (supply - upper));
  return {
    high, low: 0, span: high * 1.25,
    sample(t: number) {
      const on = t >= 0 && t < high;
      return { on, voltage: on ? supply * (1 - Math.exp(-t / tau)) : 0 };
    },
  };
}

export function timerModel(defaults: Timing, calculate: typeof pulse) {
  function prepare(p: Timing) {
    const timing = calculate(p);
    const trace = Array.from({ length: 401 }, (_, i) =>
      timing.sample(i * timing.span / 400).voltage);
    return { ...timing, trace, ...p };
  }
  function valid(p: Timing) {
    return [p.r, p.c, p.second].every(Number.isFinite) &&
      p.r >= 10 && p.r <= 100 && p.c >= 10 && p.c <= 100 &&
      (defaults.second ? p.second >= 10 && p.second <= 100 : p.second === 0);
  }
  function frame(config: ReturnType<typeof prepare>, step: number) {
    if (!Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid timer step');
    const seconds = Math.min(config.span, Math.max(0, step - 1) * dt);
    const point = config.sample(step === 0 ? -dt : seconds);
    return { ...config, step, seconds, ...point };
  }
  let state = frame(prepare(defaults), 0);
  function load(p: Timing, step: number) {
    if (!valid(p)) throw new RangeError('Invalid RC values');
    state = frame(prepare(p), step);
  }
  const model: StepBasedModel<Timing, typeof state, Timing & { step: number }> = {
    kind: 'step-based',
    get state() { return state; },
    init(p) { load(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: [], message: 'Invalid RC values' }] };
      load(p, 0);
      return { ok: true };
    },
    stepTo(step) { state = frame(state, step); },
    reset() { state = frame(state, 0); },
    snapshot() {
      const { r, c, second, step } = state;
      return { r, c, second, step };
    },
    restore({ step, ...p }) { load(p, step); },
    dispose() {},
  };
  return model;
}

export const createMonostableModel = () => timerModel({ r: 20, c: 50, second: 0 }, pulse);
