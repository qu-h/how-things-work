import { potentiometer, solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Params { vin: number }

function measure({ vin }: Params, step: number) {
  const result = solveCircuit({ ground: '0', nodes: ['supply', 'tap'], elements: [
    { kind: 'voltage', id: 'source', a: 'supply', b: '0', volts: 3 },
    ...potentiometer('p', 'supply', 'tap', '0', 10000, vin / 100),
  ] });
  if (!result.converged) throw new Error('Divider failed to converge');
  // Millivolts keep the two inclusive limits stable under solver rounding.
  const mv = Math.round(result.voltages.tap! * 1000);
  const level = mv <= 900 ? '0' : mv >= 2100 ? '1' : '?';
  return { vin, step, volts: mv / 1000, level };
}

type State = ReturnType<typeof measure>;
const initial = { vin: 40 } as const;

export function createLogicLevelsModel(): StepBasedModel<Params, State, State> {
  let state = measure(initial, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { state = measure(p, 0); },
    setParameters(p) {
      if (!(Number.isInteger(p.vin) && p.vin >= 0 && p.vin <= 100)) return { ok: false, issues: [{ path: [], message: 'Invalid input' }] };
      state = measure(p, state.step);
      return { ok: true };
    },
    stepTo(step) {
      if (!Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid step');
      state = { ...state, step };
    },
    reset() { state = measure(state, 0); },
    snapshot() { return { ...state }; },
    restore(saved) { state = measure(saved, saved.step); },
    dispose() {},
  };
}
