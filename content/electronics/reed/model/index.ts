import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { power: boolean; magnet: boolean }
interface Snapshot { parameters: Parameters; step: number }

function valid(p: Parameters) {
  return typeof p.power === 'boolean' && typeof p.magnet === 'boolean';
}

function measure(parameters: Parameters, step: number) {
  const result = solveCircuit({ ground: '0', nodes: ['supply', 'contact', 'anode'], elements: [
    { kind: 'voltage', id: 'battery', a: 'supply', b: '0', volts: parameters.power ? 3 : 0 },
    { kind: 'switch', id: 'reeds', a: 'supply', b: 'contact', closed: parameters.magnet },
    { kind: 'resistor', id: 'limit', a: 'contact', b: 'anode', ohms: 220 },
    { kind: 'led', id: 'led', a: 'anode', b: '0', color: 'red' },
  ] });
  if (!result.converged) throw new Error('Reed circuit failed to converge');
  const mA = Math.max(0, result.currents.led! * 1000);
  return { parameters, step, mA, lit: mA >= 0.1 };
}

export function createModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ power: true, magnet: false }, 0);
  function load(p: Parameters, step: number) {
    if (!valid(p) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid observation');
    state = measure({ ...p }, step);
  }
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { load(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: [], message: 'Invalid sensor parameters' }] };
      load(p, state.step);
      return { ok: true };
    },
    stepTo(step) { load(state.parameters, step); },
    reset() { load(state.parameters, 0); },
    snapshot() { return { parameters: { ...state.parameters }, step: state.step }; },
    restore({ parameters, step }) { load(parameters, step); },
    dispose() {},
  };
}
