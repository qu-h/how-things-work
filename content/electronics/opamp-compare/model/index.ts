import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { va: number; vb: number }
interface Snapshot { inputs: Parameters; step: number }

function valid({ va, vb }: Parameters) {
  return [va, vb].every(n => Number.isInteger(n) && n >= 0 && n <= 100);
}

function measure(inputs: Parameters) {
  const { va, vb } = inputs;
  // Unloaded wipers are equivalent to ideal sources. Equal settings give identical voltages.
  const r = solveCircuit({ ground: '0', nodes: ['plus', 'minus', 'out', 'anode'], elements: [
    { id: 'a', kind: 'voltage', a: 'plus', b: '0', volts: 3 * va / 100 },
    { id: 'b', kind: 'voltage', a: 'minus', b: '0', volts: 3 * vb / 100 },
    { id: 'u', kind: 'opamp', a: 'out', b: '0', plus: 'plus', minus: 'minus',
      mode: 'comparator', low: 0, high: 3 },
    { id: 'limit', kind: 'resistor', a: 'out', b: 'anode', ohms: 220 },
    { id: 'red', kind: 'led', a: 'anode', b: '0', color: 'red' },
  ] });
  if (!r.converged) return null;
  const threshold = r.voltages.minus!;
  const curve = threshold === 3 ? [[0, 0], [3, 0]] as const
    : [[0, 0], [threshold, 0], [threshold, 3], [3, 3]] as const;
  return { curve, plus: r.voltages.plus!, minus: threshold, output: r.voltages.out!, current: r.currents.red! };
}

export function createModel(): StepBasedModel<Parameters, NonNullable<ReturnType<typeof measure>> & Snapshot & { failed: boolean }, Snapshot> {
  const inputs = { va: 60, vb: 40 };
  let state = { inputs, step: 0, ...measure(inputs)!, failed: false };
  function load(inputs: Parameters, step: number) {
    if (!valid(inputs) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid settings');
    const result = measure(inputs);
    state = result ? { inputs: { ...inputs }, step, ...result, failed: false } : { ...state, failed: true };
  }
  return {
    kind: 'step-based',
    get state() { return state; },
    init(inputs) { load(inputs, 0); },
    setParameters(inputs) {
      if (!valid(inputs)) return { ok: false, issues: [{ path: [], message: 'Invalid settings' }] };
      load(inputs, state.step);
      return { ok: true };
    },
    stepTo(step) { load(state.inputs, step); },
    reset() { load(state.inputs, 0); },
    snapshot() { return { inputs: { ...state.inputs }, step: state.step }; },
    restore({ inputs, step }) { load(inputs, step); },
    dispose() {},
  };
}
