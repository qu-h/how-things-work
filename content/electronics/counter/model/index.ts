import { solveCircuit, type CircuitElement } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

// One step represents one debounced falling edge on CP.
function count(step: number) {
  if (!Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid pulse count');
  const value = step % 16;
  const weights = [8, 4, 2, 1];
  const nodes: string[] = [];
  const elements: CircuitElement[] = [];
  for (const weight of weights) {
    const output = 'q' + weight;
    const anode = 'a' + weight;
    nodes.push(output, anode);
    elements.push(
      { kind: 'voltage', id: output, a: output, b: '0', volts: value & weight ? 5 : 0 },
      { kind: 'resistor', id: 'r' + weight, a: output, b: anode, ohms: 1000 },
      { kind: 'led', id: 'led' + weight, a: anode, b: '0', color: 'red' },
    );
  }
  const result = solveCircuit({ nodes, elements, ground: '0' });
  if (!result.converged) throw new Error('Counter indicators did not converge');
  const outputs = weights.map(weight => ({
    weight, bit: Number(Boolean(value & weight)), current: result.currents['led' + weight]!,
  }));
  return { step, value, outputs };
}

export function createCounterModel(): StepBasedModel<Record<string, never>, ReturnType<typeof count>, number> {
  let state = count(0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init() { state = count(0); },
    stepTo(step) { state = count(step); },
    reset() { state = count(0); },
    snapshot() { return state.step; },
    restore(step) { state = count(step); },
    setParameters() { return { ok: true }; },
    dispose() {},
  };
}
