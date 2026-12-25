import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';
import type { ParameterValues } from '@htw/simulation-engine/core/lesson-view';

export const tests = ['battery', 'vres', 'vbulb', 'current', 'resistance', 'continuity'] as const;
type Params = { test: typeof tests[number] };
type Snapshot = { params: Params; step: number };

export function accepts(p: ParameterValues): p is Params {
  return tests.some(test => p.test === test);
}

function calculate(params: Params, step: number) {
  if (!accepts(params) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid lesson state');
  const { test } = params;
  const isolated = test === 'resistance' || test === 'continuity';
  const circuit = solveCircuit({
    nodes: ['positive', 'middle', 'return'], ground: '0',
    elements: [
      { kind: 'voltage', id: 'battery', a: 'positive', b: '0', volts: 3 },
      { kind: 'resistor', id: 'part', a: 'positive', b: 'middle', ohms: 20 },
      { kind: 'resistor', id: 'lamp', a: 'middle', b: 'return', ohms: 10 },
      { kind: 'wire', id: 'link', a: 'return', b: '0' },
    ],
  });
  if (!circuit.converged) throw new Error('No operating point');
  const { positive, middle } = circuit.voltages;
  const readings = {
    battery: positive!, vres: positive! - middle!, vbulb: middle!, current: circuit.currents.link!,
    resistance: 20 + 0.2, continuity: 0.01 + 0.2,
  };
  const unit = isolated ? 'Ω' : test === 'current' ? 'A' : 'V';
  const socket = test === 'current' ? '10A' : 'VΩmA';
  return { params: { test }, step, isolated, socket, unit, value: readings[test] };
}

export function createModel(): StepBasedModel<Params, ReturnType<typeof calculate>, Snapshot> {
  let state = calculate({ test: 'battery' }, 0);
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
