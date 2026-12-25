import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { power: boolean; pressed: boolean }
interface Snapshot extends Parameters { step: number }

function valid(p: Parameters) {
  return typeof p.power === 'boolean' && typeof p.pressed === 'boolean';
}

function measure(p: Parameters, step: number) {
  if (!valid(p) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid switch state');
  const result = solveCircuit({
    ground: '0',
    nodes: ['supply', 'common', 'red'],
    elements: [
      { kind: 'voltage', id: 'cell', a: 'supply', b: '0', volts: p.power ? 3 : 0 },
      { kind: 'resistor', id: 'limit', a: 'supply', b: 'common', ohms: 220 },
      { kind: 'switch', id: 'left', a: 'common', b: 'red', closed: p.pressed },
      { kind: 'led', id: 'red', a: 'red', b: '0', color: 'red' },
    ],
  });
  if (!result.converged) throw new Error('Switch circuit failed to converge');
  return { ...p, step, red: result.currents.red! * 1000 };
}

export function createPushButtonModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ power: false, pressed: false }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { state = measure(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: [], message: 'Invalid switch parameters' }] };
      state = measure(p, state.step);
      return { ok: true };
    },
    stepTo(step) { state = measure(state, step); },
    reset() { state = measure({ power: state.power, pressed: false }, 0); },
    snapshot() { return { power: state.power, pressed: state.pressed, step: state.step }; },
    restore(snapshot) { state = measure(snapshot, snapshot.step); },
    dispose() {},
  };
}
