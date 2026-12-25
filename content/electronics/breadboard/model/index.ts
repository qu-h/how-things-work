import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';
import type { ParameterValues } from '@htw/simulation-engine/core/lesson-view';

type Params = { wiring: 'battery' | 'loop' | 'mistake'; view: 'top' | 'inside' };
type Snapshot = { params: Params; step: number };

export function accepts(p: ParameterValues): p is Params {
  return (p.wiring === 'battery' || p.wiring === 'loop' || p.wiring === 'mistake')
    && (p.view === 'top' || p.view === 'inside');
}

function calculate(params: Params, step: number) {
  if (!accepts(params) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid lesson state');
  const connected = params.wiring !== 'battery';
  const bypass = params.wiring === 'mistake';
  const result = solveCircuit({
    ground: '0', nodes: ['plus', ...(connected && !bypass ? ['clip12'] : [])],
    elements: [
      { id: 'cell', kind: 'voltage', a: 'plus', b: '0', volts: 3 },
      ...(connected ? [{
        id: 'limit', kind: 'resistor' as const, a: 'plus', b: bypass ? '0' : 'clip12', ohms: 220,
      }] : []),
      ...(connected && !bypass ? [{
        id: 'light', kind: 'led' as const, color: 'red' as const, a: 'clip12', b: '0',
      }] : []),
    ],
  });
  if (!result.converged) throw new Error('No operating point');
  return {
    params: { ...params }, step, connected, returnColumn: bypass ? 12 : 13,
    current: result.currents.limit ?? 0, lit: (result.currents.light ?? 0) > 0.0002,
  };
}

export function createModel(): StepBasedModel<Params, ReturnType<typeof calculate>, Snapshot> {
  let state = calculate({ wiring: 'battery', view: 'top' }, 0);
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
