import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

const samples = { a: 3300, b: 6800, c: 1200 };
interface Params { pot: number; rx: string; voltage: number }
interface Snapshot extends Params { step: number }

function valid(p: Params) {
  return Number.isInteger(p.pot) && p.pot >= 0 && p.pot <= 100
    && Object.hasOwn(samples, p.rx) && [1.5, 3, 4.5].includes(p.voltage);
}

function measure({ pot, rx, voltage }: Params, step: number) {
  if (!valid({ pot, rx, voltage }) || !Number.isSafeInteger(step) || step < 0)
    throw new RangeError('Invalid bridge settings');
  const r3 = pot * 100;
  const unknown = samples[rx as keyof typeof samples];
  const result = solveCircuit({ ground: '0', nodes: ['supply', 'left', 'right'], elements: [
    { kind: 'voltage', id: 'battery', a: 'supply', b: '0', volts: voltage },
    { kind: 'resistor', id: 'r1', a: 'supply', b: 'left', ohms: 1000 },
    { kind: 'resistor', id: 'r2', a: 'left', b: '0', ohms: 1000 },
    r3 === 0 ? { kind: 'wire', id: 'r3', a: 'supply', b: 'right' }
      : { kind: 'resistor', id: 'r3', a: 'supply', b: 'right', ohms: r3 },
    { kind: 'resistor', id: 'rx', a: 'right', b: '0', ohms: unknown },
  ] });
  if (!result.converged) throw new Error('Bridge failed to converge');
  const a = result.voltages.left!;
  const b = result.voltages.right!;
  const balanced = Math.abs(a - b) < 1e-9;
  return { pot, rx, voltage, step, r3, a, b, balanced, difference: balanced ? 0 : a - b };
}

export function createBridgeModel(): StepBasedModel<Params, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ pot: 50, rx: 'a', voltage: 3 }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { state = measure(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: [], message: 'Invalid bridge settings' }] };
      state = measure(p, state.step);
      return { ok: true };
    },
    stepTo(step) { state = measure(state, step); },
    reset() { state = measure(state, 0); },
    snapshot() {
      const { pot, voltage, rx, step } = state;
      return { pot, voltage, rx, step };
    },
    restore(s) { state = measure(s, s.step); },
    dispose() {},
  };
}
