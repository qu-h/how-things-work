import type { StepBasedModel } from '@htw/simulation-engine/core/model';
import { nightLight, validLight } from '../../comparator/model';

interface Parameters { light: number; rf: boolean }
const offsets = [0, 2, 4, 2, 0, -2, -4, -2];
export const lastStep = 32;

function sample({ light, rf }: Parameters, step: number, previous: boolean) {
  if (!validLight(light) || typeof rf !== 'boolean' || !Number.isSafeInteger(step) || step < 0 || step > lastStep)
    throw new RangeError('Invalid dusk sample');
  const actual = Math.min(100, Math.max(0, light + offsets[step % offsets.length]!));
  return { light, rf, step, ...nightLight(actual, rf, previous) };
}

type State = ReturnType<typeof sample> & { trace: number[] };

function start(params: Parameters, previous = false): State {
  const reading = sample(params, 0, previous);
  return { ...reading, trace: [reading.output] };
}

export function createSchmittModel(): StepBasedModel<Parameters, State, State> {
  let state = start({ light: 33, rf: false });
  return {
    kind: 'step-based',
    get state() { return state; },
    init(params) { state = start(params); },
    setParameters(params) {
      if (!validLight(params.light) || typeof params.rf !== 'boolean')
        return { ok: false, issues: [{ path: [], message: 'Invalid dusk settings' }] };
      const reading = sample(params, state.step, state.lit);
      state = { ...reading, trace: [...state.trace.slice(0, -1), reading.output] };
      return { ok: true };
    },
    stepTo(step) {
      if (!Number.isSafeInteger(step) || step < 0 || step > lastStep) throw new RangeError('Invalid step');
      if (step < state.step) {
        state = { ...sample(state, step, state.trace[step]! > 1.5), trace: state.trace.slice(0, step + 1) };
      }
      while (state.step < step) {
        const next = sample(state, state.step + 1, state.lit);
        state = { ...next, trace: [...state.trace, next.output] };
      }
    },
    reset() { state = start(state); },
    snapshot() { return { ...state, trace: [...state.trace] }; },
    restore(snapshot) { state = { ...snapshot, trace: [...snapshot.trace] }; },
    dispose() {},
  };
}
