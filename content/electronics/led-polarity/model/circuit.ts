import { solveCircuit, type LED_VF } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Circuit {
  volts: number;
  ohms: number;
  color: keyof typeof LED_VF;
  reverse?: boolean;
  failed?: boolean;
  series?: number;
  forward?: number;
}

function measure({ volts, ohms, color, reverse = false, failed = false, series = 5, forward }: Circuit) {
  const result = solveCircuit({ ground: '0', nodes: ['supply', 'pin'], elements: [
    { kind: 'voltage', id: 'battery', a: 'supply', b: '0', volts },
    ohms === 0 ? { kind: 'wire', id: 'link', a: 'supply', b: 'pin' }
      : { kind: 'resistor', id: 'limit', a: 'supply', b: 'pin', ohms },
    failed ? { kind: 'switch', id: 'led', a: 'pin', b: '0', closed: false }
      : { kind: 'led', id: 'led', color, series, ...(forward === undefined ? {} : { forward }),
          a: reverse ? '0' : 'pin', b: reverse ? 'pin' : '0' },
  ] });
  if (!result.converged) throw new Error('LED circuit failed to converge');
  const ma = Math.abs(result.currents.led!) * 1000;
  const pin = result.voltages.pin!;
  return { volts, ohms, color, reverse, failed, ma, ledV: reverse ? -pin : pin,
    resistorV: volts - pin, glow: ma < 0.2 ? 0 : Math.min(1, Math.sqrt(ma / 20)) };
}

export type Reading = ReturnType<typeof measure>;
export function ledModel<P extends object>(initial: P, valid: (p: P) => boolean,
  circuit: (p: P) => Circuit): StepBasedModel<P, Reading & { params: P; step: number }, { params: P; step: number }> {
  function read(params: P, step: number) {
    if (!valid(params) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid LED settings');
    return { params: { ...params }, step, ...measure(circuit(params)) };
  }
  let state = read(initial, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { state = read(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: [], message: 'Invalid LED settings' }] };
      state = read(p, state.step);
      return { ok: true };
    },
    stepTo(step) { state = read(state.params, step); },
    reset() { state = read(state.params, 0); },
    snapshot() { return { params: { ...state.params }, step: state.step }; },
    restore({ params, step }) { state = read(params, step); },
    dispose() {},
  };
}
