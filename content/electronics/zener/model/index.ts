import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { dir: 'forward' | 'reverse'; volts: number }
type Snapshot = Parameters & { step: number };

function valid(p: Parameters) {
  return (p.dir === 'forward' || p.dir === 'reverse') && Number.isInteger(p.volts) && p.volts >= 3 && p.volts <= 9;
}

function sample(dir: Parameters['dir'], volts: number) {
  const forward = dir === 'forward';
  const r = solveCircuit({ ground: '0', nodes: ['source', 'tap'], elements: [
    { kind: 'voltage', id: 'supply', a: 'source', b: '0', volts },
    { kind: 'resistor', id: 'limit', a: 'source', b: 'tap', ohms: 220 },
    { kind: 'zener', id: 'z', a: forward ? 'tap' : '0', b: forward ? '0' : 'tap', breakdown: 4.7 },
  ] });
  if (!r.converged) throw new Error('Zener circuit failed to converge');
  const drop = r.voltages.tap!;
  return { drop, resistor: volts - drop, current: r.currents.limit! };
}

function measure({ dir, volts }: Parameters, step: number) {
  const curve = Array.from({ length: 19 }, (_, i) => [i / 2, sample(dir, i / 2).drop] as const);
  return { dir, volts, step, curve, ...sample(dir, volts) };
}

export function createZenerModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ dir: 'reverse', volts: 6 }, 0);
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
      const { dir, volts, step } = state;
      return { dir, volts, step };
    },
    restore(p) { load(p, p.step); },
    dispose() { /* No external resources. */ },
  };
}
