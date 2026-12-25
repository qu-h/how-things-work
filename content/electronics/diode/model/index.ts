import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { dir: 'forward' | 'reverse' }
type Snapshot = Parameters & { step: number };

function valid(p: Parameters) {
  return (p.dir === 'forward' || p.dir === 'reverse');
}

function measure({ dir }: Parameters, step: number) {
  const forward = dir === 'forward';
  const r = solveCircuit({ ground: '0', nodes: ['source', 'left', 'right'], elements: [
    { kind: 'voltage', id: 'cell', a: 'source', b: '0', volts: 3 },
    { kind: 'resistor', id: 'limit', a: 'source', b: 'left', ohms: 100 },
    { kind: 'diode', id: 'd', a: forward ? 'left' : 'right', b: forward ? 'right' : 'left' },
    { kind: 'led', id: 'light', a: 'right', b: '0', color: 'red' },
    // Finite meter impedance keeps the LED node referenced when the diode blocks.
    { kind: 'resistor', id: 'meter', a: 'right', b: '0', ohms: 1e7 },
  ] });
  if (!r.converged) throw new Error('Diode circuit failed to converge');
  const led = r.voltages.right!;
  return { dir, step, led, current: r.currents.limit!, resistor: 3 - r.voltages.left!,
    drop: Math.abs(r.voltages.left! - led) };
}

export function createDiodeModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ dir: 'forward' }, 0);
  function load(p: Parameters, step: number) {
    if (!valid(p) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid circuit settings');
    state = measure(p, step);
  }
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { load(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: [], message: 'Invalid circuit settings' }] };
      load(p, state.step);
      return { ok: true };
    },
    stepTo(step) { load(state, step); },
    reset() { load(state, 0); },
    snapshot() {
      const { dir, step } = state;
      return { dir, step };
    },
    restore(p) { load(p, p.step); },
    dispose() { /* No external resources. */ },
  };
}
