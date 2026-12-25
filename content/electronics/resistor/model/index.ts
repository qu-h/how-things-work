import type { StepBasedModel } from '@htw/simulation-engine/core/model';
import type { ParameterValues } from '@htw/simulation-engine/core/lesson-view';
import { solveCircuit } from '@htw/simulation-engine/core/circuit';

export const values = [10, 20, 30, 50, 90, 140];
const defaults = { resistance: '10', power: false, board: false };

function calculate(params: ParameterValues, step: number) {
  const { power, board, resistance } = params;
  const ohms = Number(resistance);
  if (!Number.isSafeInteger(step) || step < 0 || !values.includes(ohms) ||
      typeof power !== 'boolean' || typeof board !== 'boolean') throw new RangeError('Invalid fan settings');
  const result = solveCircuit({ nodes: ['supply', 'motor'], ground: '0', elements: [
    { id: 'source', kind: 'voltage', a: 'supply', b: '0', volts: power ? 3 : 0 },
    { id: 'limit', kind: 'resistor', a: 'supply', b: 'motor', ohms },
    { id: 'load', kind: 'resistor', a: 'motor', b: '0', ohms: 10 },
  ] });
  if (!result.converged) throw new RangeError('No operating point');
  const ma = Math.round(result.currents.load! * 1e6) / 1000;
  const speed = ma < 50 ? 0 : Math.round(ma / 1.5);
  return { params: { ...params }, step, ohms, board, power, ma, speed, volts: result.voltages.motor! };
}

type Snapshot = { params: ParameterValues; step: number };

export function createModel(): StepBasedModel<ParameterValues, ReturnType<typeof calculate>, Snapshot> {
  let state = calculate(defaults, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(params) { state = calculate(params, 0); },
    setParameters(params) {
      try {
        state = calculate(params, state.step);
        return { ok: true };
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        return { ok: false, issues: [{ path: [], message: error.message }] };
      }
    },
    stepTo(step) { state = calculate(state.params, step); },
    reset() { state = calculate(state.params, 0); },
    snapshot() { return { params: { ...state.params }, step: state.step }; },
    restore({ params, step }) { state = calculate(params, step); },
    dispose() {},
  };
}
