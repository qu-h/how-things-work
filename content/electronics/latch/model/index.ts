import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

function indicator(high: boolean) {
  const result = solveCircuit({ ground: '0', nodes: ['out', 'anode'], elements: [
    { kind: 'voltage', id: 'driver', a: 'out', b: '0', volts: high ? 3 : 0 },
    { kind: 'resistor', id: 'limit', a: 'out', b: 'anode', ohms: 330 },
    { kind: 'led', id: 'light', a: 'anode', b: '0', color: 'red' },
  ] });
  if (!result.converged) throw new Error('LED circuit failed to converge');
  return result.currents.light! * 1000;
}

type Action = 'set' | 'reset' | 'hold';
interface Params { action: Action }

function measure({ action, q: previous }: Params & { q: boolean }, step: number) {
  const sBar = action !== 'set';
  const rBar = action !== 'reset';
  // Settle the cross-coupled pair from the last stable output.
  const feedback = !(rBar && previous);
  const q = !(sBar && feedback);
  const qBar = !(rBar && q);
  return { action, step, q, qBar, sBar, rBar, ma: indicator(q) };
}

type State = ReturnType<typeof measure>;
const initial = { action: 'hold', q: false } as const;

export function createLatchModel(): StepBasedModel<Params, State, State> {
  let state = measure(initial, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { state = measure({ action: p.action, q: false }, 0); },
    setParameters(p) {
      if (!(p.action === 'hold' || p.action === 'set' || p.action === 'reset')) return { ok: false, issues: [{ path: [], message: 'Invalid input' }] };
      state = measure({ action: p.action, q: state.q }, state.step);
      return { ok: true };
    },
    stepTo(step) {
      if (!Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid step');
      state = { ...state, step };
    },
    reset() { state = measure(initial, 0); },
    snapshot() { return { ...state }; },
    restore(saved) { state = measure(saved, saved.step); },
    dispose() {},
  };
}
