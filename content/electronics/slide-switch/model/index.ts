import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { power: boolean; sw: 'red' | 'green' }
interface Snapshot extends Parameters { step: number }

function valid(p: Parameters) {
  return typeof p.power === 'boolean' && (p.sw === 'red' || p.sw === 'green');
}

function measure(p: Parameters, step: number) {
  if (!valid(p) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid switch state');
  const result = solveCircuit({
    ground: '0',
    nodes: ['supply', 'common', 'red', 'green'],
    elements: [
      { kind: 'voltage', id: 'cell', a: 'supply', b: '0', volts: p.power ? 3 : 0 },
      { kind: 'resistor', id: 'limit', a: 'supply', b: 'common', ohms: 220 },
      { kind: 'switch', id: 'left', a: 'common', b: 'red', closed: p.sw === 'red' },
      { kind: 'led', id: 'red', a: 'red', b: '0', color: 'red' },
      { kind: 'switch', id: 'right', a: 'common', b: 'green', closed: p.sw === 'green' },
      { kind: 'led', id: 'green', a: 'green', b: '0', color: 'green' },
    ],
  });
  if (!result.converged) throw new Error('Switch circuit failed to converge');
  return { ...p, step, red: result.currents.red! * 1000, green: result.currents.green! * 1000 };
}

export function createSlideSwitchModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ power: false, sw: 'red' }, 0);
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
    reset() { state = measure({ power: state.power, sw: state.sw }, 0); },
    snapshot() { return { power: state.power, sw: state.sw, step: state.step }; },
    restore(snapshot) { state = measure(snapshot, snapshot.step); },
    dispose() {},
  };
}
