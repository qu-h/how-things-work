import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { vin: number; rf: string }
interface Snapshot { inputs: Parameters; step: number }

function valid({ vin, rf }: Parameters) {
  return Number.isInteger(vin) && vin >= 0 && vin <= 100 && ['r10k', 'r22k', 'r47k', 'r100k'].includes(rf);
}

function measure(inputs: Parameters) {
  const { vin, rf } = inputs;
  const feedback = Number(rf.slice(1, -1)) * 1000;
  const gain = 1 + feedback / 10000;
  // The unloaded 10 kΩ pot sits below a fixed 22 kΩ resistor.
  const input = (3 * 10 / 32) * vin / 100;
  const r = solveCircuit({ ground: '0', nodes: ['plus', 'minus', 'out'], elements: [
    { id: 'wiper', kind: 'voltage', a: 'plus', b: '0', volts: input },
    { id: 'rf', kind: 'resistor', a: 'out', b: 'minus', ohms: feedback },
    { id: 'rg', kind: 'resistor', a: 'minus', b: '0', ohms: 10000 },
    { id: 'u', kind: 'opamp', a: 'out', b: '0', plus: 'plus', minus: 'minus',
      mode: 'linear', low: 0, high: 3 },
  ] });
  if (!r.converged) return null;
  const output = r.voltages.out!;
  const max = 3 * 10 / 32;
  const knee = Math.min(max, 3 / gain);
  const curve = [[0, 0], [knee, knee * gain], [max, Math.min(3, max * gain)]] as const;
  return { curve, input, feedback, gain, output, minus: r.voltages.minus!, clipped: output >= 3 - 1e-9 };
}

export function createModel(): StepBasedModel<Parameters, NonNullable<ReturnType<typeof measure>> & Snapshot & { failed: boolean }, Snapshot> {
  const inputs = { vin: 30, rf: 'r22k' };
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
