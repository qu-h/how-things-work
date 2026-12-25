import { solveCircuit, type CircuitElement } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export interface Inputs { s1: boolean; s2: boolean; power: boolean }
type Snapshot = Inputs & { step: number };

// Finite contact resistances avoid floating travellers and redundant ideal wire loops.
export function contact(id: string, a: string, b: string, closed: boolean): CircuitElement {
  return { kind: 'resistor', id, a, b, ohms: closed ? 0.1 : 1e8 };
}

export function readLed(power: boolean, nodes: string[], contacts: CircuitElement[]) {
  const result = solveCircuit({
    ground: '0', nodes: ['source', 'out', 'led', ...nodes],
    elements: [
      { kind: 'voltage', id: 'cell', a: 'source', b: '0', volts: power ? 3 : 0 },
      ...contacts,
      { kind: 'resistor', id: 'limit', a: 'out', b: 'led', ohms: 220 },
      { kind: 'led', id: 'red', a: 'led', b: '0', color: 'red' },
    ],
  });
  if (!result.converged) throw new Error('Switch circuit failed to converge');
  const milliamps = result.currents.red! * 1000;
  return { milliamps, lit: milliamps >= 0.1 };
}

function valid(p: Inputs) {
  return [p.s1, p.s2, p.power].every(value => typeof value === 'boolean');
}

export function switchModel<T extends object>(measure: (p: Inputs) => T):
  StepBasedModel<Inputs, Snapshot & T, Snapshot> {
  function solve({ s1, s2, power }: Inputs, step: number) {
    const inputs = { s1, s2, power };
    if (!valid(inputs) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid switch state');
    return { ...inputs, step, ...measure(inputs) };
  }
  let state = solve({ s1: false, s2: false, power: true }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { state = solve(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: [], message: 'Expected boolean switches' }] };
      state = solve(p, state.step);
      return { ok: true };
    },
    reset() { state = solve(state, 0); },
    stepTo(step) { state = solve(state, step); },
    snapshot() {
      const { s1, s2, power, step } = state;
      return { s1, s2, power, step };
    },
    restore(snapshot) { state = solve(snapshot, snapshot.step); },
    dispose() { /* Static DC circuit. */ },
  };
}
