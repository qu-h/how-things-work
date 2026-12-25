import type { StepBasedModel } from '@htw/simulation-engine/core/model';
import type { ParameterValues } from '@htw/simulation-engine/core/lesson-view';

export const values = [1000,1200,1500,1800,2200,2700,3300,3900,4700,5600,6800,8200,10000];
const defaults = { left: 'r4700', right: 'r4700', goal: 'g5000', join: 'parallel', board: false };

function calculate(params: ParameterValues, step: number) {
  const { left, right, goal, join, board } = params;
  const a = values.find(r => left === 'r' + r);
  const b = values.find(r => right === 'r' + r);
  if (!Number.isSafeInteger(step) || step < 0 || !a || !b || typeof board !== 'boolean' ||
      (join !== 'parallel' && join !== 'series') || !['free','g5000','g3000','g9000','g600'].includes(String(goal)))
    throw new RangeError('Invalid E12 selection');
  const target = goal === 'free' ? 0 : Number(String(goal).slice(1));
  const nearest = values.reduce((best,r) => Math.abs(r-target) < Math.abs(best-target) ? r : best);
  const series = join === 'series';
  const ohms = series ? a + b : a * b / (a + b);
  return { params: { ...params }, step, a, b, board, target, nearest, series, ohms, error: ohms-target };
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
