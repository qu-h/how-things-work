import { ldrResistance, solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { light: number }
interface Snapshot extends Parameters { step: number }

export function validLight(light: number) {
  return Number.isFinite(light) && light >= 0 && light <= 100;
}

// Hold the previous rail while deciding, then settle the reference after a transition.
export function nightLight(light: number, feedback = false, previous = false) {
  if (!validLight(light)) throw new RangeError('Invalid brightness');
  const resistance = ldrResistance(0.1 + 0.297 * light);
  const solve = (high: boolean) => solveCircuit({
    ground: '0', nodes: ['supply', 'sensor', 'ref', 'out', 'anode', 'held'],
    elements: [
      { kind: 'voltage', id: 'cell', a: 'supply', b: '0', volts: 3 },
      { kind: 'resistor', id: 'ldr', a: 'supply', b: 'sensor', ohms: resistance },
      { kind: 'resistor', id: 'bottom', a: 'sensor', b: '0', ohms: 10000 },
      { kind: 'resistor', id: 'upper', a: 'supply', b: 'ref', ohms: 10000 },
      { kind: 'resistor', id: 'lower', a: 'ref', b: '0', ohms: 10000 },
      { kind: 'voltage', id: 'memory', a: 'held', b: '0', volts: high ? 3 : 0 },
      ...(feedback ? [{ kind: 'resistor' as const, id: 'rf', a: 'held', b: 'ref', ohms: 20000 }] : []),
      { kind: 'opamp', id: 'compare', mode: 'comparator', a: 'out', b: '0',
        plus: 'ref', minus: 'sensor', low: 0, high: 3 },
      { kind: 'resistor', id: 'limit', a: 'out', b: 'anode', ohms: 330 },
      { kind: 'led', id: 'led', a: 'anode', b: '0', color: 'red' },
    ],
  });
  let result = solve(previous);
  if (feedback && result.converged && (result.voltages.out! > 1.5) !== previous) result = solve(!previous);
  if (!result.converged) throw new Error('Night light failed to converge');
  const output = result.voltages.out!;
  return { brightness: light, resistance, sensor: result.voltages.sensor!, reference: result.voltages.ref!,
    output, lit: output > 1.5, current: result.currents.led! * 1000 };
}

function measure({ light, step }: Snapshot) {
  if (!Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid step');
  return { light, step, ...nightLight(light) };
}

export function createComparatorModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ light: 60, step: 0 });
  return {
    kind: 'step-based',
    get state() { return state; },
    init({ light }) { state = measure({ light, step: 0 }); },
    setParameters({ light }) {
      if (!validLight(light)) return { ok: false, issues: [{ path: ['light'], message: 'Invalid brightness' }] };
      state = measure({ light, step: state.step });
      return { ok: true };
    },
    stepTo(step) { state = measure({ light: state.light, step }); },
    reset() { state = measure({ light: state.light, step: 0 }); },
    snapshot() { return { light: state.light, step: state.step }; },
    restore(snapshot) { state = measure(snapshot); },
    dispose() {},
  };
}
