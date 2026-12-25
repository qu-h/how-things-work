import { solveCircuit, ntcResistance } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { power: boolean; temperature: number }
interface Snapshot { parameters: Parameters; step: number }

function valid(p: Parameters) {
  return typeof p.power === 'boolean' && Number.isInteger(p.temperature) && p.temperature >= 20 && p.temperature <= 35;
}

function divider(temperature: number, volts: number) {
  const upper = ntcResistance(temperature);
  const lower = 2400;
  return { upper, lower, unloaded: volts * lower / (upper + lower) };
}

function measure(parameters: Parameters, step: number) {
  const volts = parameters.power ? 3 : 0;
  const dividerState = divider(parameters.temperature, volts);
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
  const points = Array.from({ length: 16 }, (_, i) => {
    const x = 20 + i;
    return [x, divider(x, volts).unloaded] as const;
  });
  return { parameters, step, ...dividerState, points, base: result.voltages.base!, mA, lit: mA >= 0.1 };
}

export function createModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ power: true, temperature: 20 }, 0);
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
