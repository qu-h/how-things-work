import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { buffer: string; rl: string }
interface Snapshot { inputs: Parameters; step: number }

function valid({ buffer, rl }: Parameters) {
  return (buffer === 'with' || buffer === 'without') && ['r1k', 'r4k7', 'r10k'].includes(rl);
}

function measure(inputs: Parameters) {
  const { buffer, rl } = inputs;
  const buffered = buffer === 'with';
  const resistance = rl === 'r1k' ? 1000 : rl === 'r4k7' ? 4700 : 10000;
  const r = solveCircuit({ ground: '0', nodes: ['supply', 'tap', 'out'], elements: [
    { id: 'cell', kind: 'voltage', a: 'supply', b: '0', volts: 3 },
    { id: 'top', kind: 'resistor', a: 'supply', b: 'tap', ohms: 10000 },
    { id: 'bottom', kind: 'resistor', a: 'tap', b: '0', ohms: 10000 },
    buffered ? { id: 'u', kind: 'opamp', a: 'out', b: '0', plus: 'tap', minus: 'out',
      mode: 'linear', low: 0, high: 3 } : { id: 'link', kind: 'wire', a: 'tap', b: 'out' },
    { id: 'load', kind: 'resistor', a: 'out', b: '0', ohms: resistance },
  ] });
  if (!r.converged) return null;
  // Ideal reference curves use the divider's 5 kΩ Thévenin resistance.
  const curve = Array.from({ length: 101 }, (_, i) => {
    const k = i / 10;
    return [k, buffered ? 1.5 : 1.5 * k / (5 + k)] as const;
  });
  return { curve, buffered, resistance, tap: r.voltages.tap!, output: r.voltages.out!, current: r.currents.load! };
}

export function createModel(): StepBasedModel<Parameters, NonNullable<ReturnType<typeof measure>> & Snapshot & { failed: boolean }, Snapshot> {
  const inputs = { buffer: 'with', rl: 'r1k' };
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
