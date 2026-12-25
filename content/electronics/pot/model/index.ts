import { potentiometer, solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { pot: number }
type Snapshot = Parameters & { step: number };

function valid({ pot }: Parameters) {
  return Number.isInteger(pot) && pot >= 0 && pot <= 100;
}

function measure(parameters: Parameters, step: number) {
  if (!valid(parameters) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid pot parameters or step');
  const { pot } = parameters;
  // The wiper and the first end form a rheostat. Leave the other end open.
  const result = solveCircuit({ ground: '0', nodes: ['plus', 'tap', 'unused', 'anode'], elements: [
    { kind: 'voltage', id: 'cell', a: 'plus', b: '0', volts: 3 },
    ...potentiometer('track', 'plus', 'tap', 'unused', 10000, pot / 100),
    { kind: 'resistor', id: 'limit', a: 'tap', b: 'anode', ohms: 220 },
    { kind: 'led', id: 'lamp', a: 'anode', b: '0', color: 'red' },
  ] });
  if (!result.converged) throw new Error('Variable resistor circuit failed to converge');
  const current = result.currents.lamp!;
  return { pot, step, current, resistance: (100 - pot) * 100, glow: Math.min(1, Math.sqrt(current / 0.006)) };
}

export function createPotModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ pot: 50 }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(parameters) { state = measure(parameters, 0); },
    setParameters(parameters) {
      if (!valid(parameters)) return { ok: false, issues: [{ path: [], message: 'Invalid pot parameters' }] };
      state = measure(parameters, state.step);
      return { ok: true };
    },
    stepTo(step) { state = measure(state, step); },
    reset() { state = measure(state, 0); },
    snapshot() {
      const { pot, step } = state;
      return { pot, step };
    },
    restore(snapshot) { state = measure(snapshot, snapshot.step); },
    dispose() { /* No external resources. */ },
  };
}
