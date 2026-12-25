import { solveCircuit, type Netlist } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export const choices = ["ac","dc"] as const;
type Choice = typeof choices[number];
export function isChoice(value: unknown): value is Choice {
  return choices.some(option => option === value);
}
export const frequencies = ['half', 'one', 'two', 'ten', 'fifty'] as const;
export const hertz = { half: 0.5, one: 1, two: 2, ten: 10, fifty: 50 };
type Frequency = typeof frequencies[number];
export function isFrequency(value: unknown): value is Frequency {
  return frequencies.some(option => option === value);
}
// At most half a cycle per playback second to avoid flashing.
export function voltageAt(mode: Choice, phase: number) {
  return mode === 'dc' ? 3 : 3 * Math.sin(2 * Math.PI * phase);
}
interface Parameters { mode: Choice; freq: Frequency }
interface Snapshot extends Parameters { step: number }

function valid(p: Parameters) {
  return isChoice(p.mode) && isFrequency(p.freq);
}

function measure(p: Parameters, step: number) {
  if (!valid(p) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid configuration or step');
  const { mode, freq } = p;
  const phase = (step % 40) / 40;
  const volts = voltageAt(mode, phase);
  const circuit: Netlist = { ground: '0', nodes: ['s','led'], elements: [
    { kind: 'voltage', id: 'source', a: 's', b: '0', volts },
    { kind: 'resistor', id: 'limit', a: 's', b: 'led', ohms: 150 },
    { kind: 'led', id: 'red', a: 'led', b: '0', color: 'red' },
    { kind: 'led', id: 'green', a: '0', b: 'led', color: 'green' },
  ] };
  const result = solveCircuit(circuit);
  if (!result.converged) throw new Error('LED circuit did not converge');
  const lit = result.currents.red! > 0.001 ? 'red' : result.currents.green! > 0.001 ? 'green' : 'off';
  return { mode, freq, step, phase, volts, lit, current: result.currents.limit!,
    seconds: step / (40 * (mode === 'ac' ? hertz[freq] : 0.5)) };
}

export function createModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ mode: choices[0], freq: 'half' }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { state = measure(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: ['mode'], message: 'Invalid selection' }] };
      state = measure(p, state.step);
      return { ok: true };
    },
    stepTo(step) { state = measure(state, step); },
    reset() { state = measure(state, 0); },
    snapshot() { return { mode: state.mode, step: state.step, freq: state.freq }; },
    restore(p) { state = measure(p, p.step); },
    dispose() { /* Stateless solver. */ },
  };
}
