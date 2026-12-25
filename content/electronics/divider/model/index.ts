import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { r1: number; r2: number }
type Snapshot = Parameters & { step: number };

function valid({ r1, r2 }: Parameters) {
  return [r1, r2].every(r => Number.isInteger(r) && r >= 100 && r <= 10000 && r % 100 === 0);
}

function measure(parameters: Parameters, step: number) {
  if (!valid(parameters) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid divider parameters or step');
  const { r1, r2 } = parameters;
  const result = solveCircuit({ ground: '0', nodes: ['plus', 'tap'], elements: [
    { kind: 'voltage', id: 'cell', a: 'plus', b: '0', volts: 3 },
    { kind: 'resistor', id: 'top', a: 'plus', b: 'tap', ohms: r1 },
    { kind: 'resistor', id: 'bottom', a: 'tap', b: '0', ohms: r2 },
  ] });
  if (!result.converged) throw new Error('Divider failed to converge');
  const v2 = result.voltages.tap!;
  return { r1, r2, step, v1: result.voltages.plus! - v2, v2, current: result.currents.top! };
}

export function createDividerModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ r1: 1000, r2: 1000 }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(parameters) { state = measure(parameters, 0); },
    setParameters(parameters) {
      if (!valid(parameters)) return { ok: false, issues: [{ path: [], message: 'Invalid divider parameters' }] };
      state = measure(parameters, state.step);
      return { ok: true };
    },
    stepTo(step) { state = measure(state, step); },
    reset() { state = measure(state, 0); },
    snapshot() {
      const { r1, r2, step } = state;
      return { r1, r2, step };
    },
    restore(snapshot) { state = measure(snapshot, snapshot.step); },
    dispose() { /* No external resources. */ },
  };
}
