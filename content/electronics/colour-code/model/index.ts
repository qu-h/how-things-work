import type { StepBasedModel } from '@htw/simulation-engine/core/model';
import type { ParameterValues } from '@htw/simulation-engine/core/lesson-view';

const defaults = { bands: 'four', goal: 'free', first: 'c1', second: 'c0', third: 'c0', mult: 'c2', tol: 'c10' };
const tolerances = [0, 1, 2, 0, 0, 0.5, 0.25, 0.1, 0.05, 0, 5, 10];
export function bandValue(key: string, index: number) {
  if (key === 'tol') return tolerances[index] || undefined;
  if (key === 'mult') return index === 10 ? 0.1 : index === 11 ? 0.01 : 10 ** index;
  return index > 9 || (key === 'first' && !index) ? undefined : index;
}

function calculate(params: ParameterValues, step: number) {
  const { bands, goal } = params;
  if (!Number.isSafeInteger(step) || step < 0 || (bands !== 'four' && bands !== 'five') ||
      !['free','g220','g4700','g47000','g1000000'].includes(String(goal))) throw new RangeError('Invalid challenge');
  const keys = ['first','second','third','mult','tol'];
  const all = keys.map(key => {
    const code = String(params[key]);
    const index = Number(code.slice(1));
    const value = bandValue(key, index);
    if (!/^c([0-9]|1[01])$/.test(code) || value === undefined) throw new RangeError('Invalid band');
    return { key, index, value };
  });
  const visible = all.filter(b => bands === 'five' || b.key !== 'third');
  const digits = Number(visible.slice(0,-2).map(b => b.value).join(''));
  const multiplier = all[3]!.value;
  const tolerance = all[4]!.value;
  const ohms = Number((digits * multiplier).toPrecision(12));
  const delta = ohms * tolerance / 100;
  const target = goal === 'free' ? 0 : Number(String(goal).slice(1));
  return { params: { ...params }, step, visible, digits, multiplier, tolerance, ohms, delta, target };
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
