import { solveCircuit, ldrResistance } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { power: boolean; light: number; trim: number }
interface Snapshot { parameters: Parameters; step: number }

function valid(p: Parameters) {
  return typeof p.power === 'boolean' && [p.light, p.trim].every(v => Number.isInteger(v) && v >= 0 && v <= 100);
}

function divider(light: number, trim: number, volts: number) {
  const upper = 10000 + trim * 1000;
  const lower = ldrResistance(0.1 * 10 ** (light / 25));
  return { upper, lower, unloaded: volts * lower / (upper + lower) };
}

function measure(parameters: Parameters, step: number) {
  const volts = parameters.power ? 3 : 0;
  const dividerState = divider(parameters.light, parameters.trim, volts);
  const { upper, lower } = dividerState;
  const result = solveCircuit({ ground: '0', nodes: ['supply', 'base', 'anode', 'collector'], elements: [
    { kind: 'voltage', id: 'battery', a: 'supply', b: '0', volts },
    { kind: 'resistor', id: 'upper', a: 'supply', b: 'base', ohms: upper },
    { kind: 'resistor', id: 'lower', a: 'base', b: '0', ohms: lower },
    { kind: 'resistor', id: 'limit', a: 'supply', b: 'anode', ohms: 220 },
    { kind: 'led', id: 'led', a: 'anode', b: 'collector', color: 'red' },
    { kind: 'npn', id: 'driver', a: 'collector', b: '0', base: 'base' },
  ] });
  if (!result.converged) throw new Error('Sensor circuit failed to converge');
  const mA = Math.max(0, result.currents.led! * 1000);
  const points = Array.from({ length: 101 }, (_, i) => {
    const x = i;
    return [x, divider(x, parameters.trim, volts).unloaded] as const;
  });
  return { parameters, step, ...dividerState, points, base: result.voltages.base!, mA, lit: mA >= 0.1 };
}

export function createModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ power: true, light: 52, trim: 50 }, 0);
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
