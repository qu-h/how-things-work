import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';
import type { ParameterValues } from '@htw/simulation-engine/core/lesson-view';

type Params = { on: boolean; show: 'currents' | 'voltages'; r1: number; r2: number; r3: number };

function resistance(value: unknown, min: number) {
  return typeof value === 'number' && value >= min && value <= 1000 && value % 10 === 0;
}
type Snapshot = { params: Params; step: number };

export function accepts(p: ParameterValues): p is Params {
  return typeof p.on === 'boolean' && (p.show === 'currents' || p.show === 'voltages')
    && resistance(p.r1, 100) && resistance(p.r2, 220) && resistance(p.r3, 220);
}

function calculate(params: Params, step: number) {
  if (!accepts(params) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid lesson state');
  const supply = params.on ? 3 : 0;
  const result = solveCircuit({
    ground: '0', nodes: ['plus', 'junction'],
    elements: [
      { kind: 'voltage', id: 'cell', a: 'plus', b: '0', volts: supply },
      { kind: 'resistor', id: 'r1', a: 'plus', b: 'junction', ohms: params.r1 },
      { kind: 'resistor', id: 'r2', a: 'junction', b: '0', ohms: params.r2 },
      { kind: 'resistor', id: 'r3', a: 'junction', b: '0', ohms: params.r3 },
    ],
  });
  if (!result.converged) throw new Error('No operating point');
  const v2 = params.on ? result.voltages.junction! : 0;
  const { r1, r2, r3 } = result.currents;
  // Avoid displaying signed zero from the matrix solution when power is off.
  const currents = params.on ? { i1: r1!, i2: r2!, i3: r3! } : { i1: 0, i2: 0, i3: 0 };
  return { params: { ...params }, step, supply, v1: supply - v2, v2, v3: v2, ...currents };
}

export function createModel(): StepBasedModel<Params, ReturnType<typeof calculate>, Snapshot> {
  let state = calculate({ on: true, show: 'currents', r1: 100, r2: 220, r3: 470 }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(params) { state = calculate(params, 0); },
    setParameters(params) {
      if (!accepts(params)) return { ok: false, issues: [{ path: [], message: 'Invalid settings' }] };
      state = calculate(params, state.step);
      return { ok: true };
    },
    stepTo(step) { state = calculate(state.params, step); },
    reset() { state = calculate(state.params, 0); },
    snapshot() { return { params: { ...state.params }, step: state.step }; },
    restore({ params, step }) { state = calculate(params, step); },
    dispose() { /* No resources. */ },
  };
}
