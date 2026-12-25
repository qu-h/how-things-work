import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Digits { d1: number; d2: number; zeros: number }
interface Snapshot extends Digits { step: number }

function valid({ d1, d2, zeros }: Digits) {
  return [d1, d2, zeros].every(Number.isInteger) &&
    d1 >= 1 && d1 <= 9 && d2 >= 0 && d2 <= 9 && zeros >= 0 && zeros <= 5;
}

function decode({ d1, d2, zeros }: Digits, step: number) {
  if (!valid({ d1, d2, zeros }) || !Number.isSafeInteger(step) || step < 0) {
    throw new RangeError('Invalid capacitor code or step');
  }
  const significant = 10 * d1 + d2;
  const pf = significant * 10 ** zeros;
  return { d1, d2, zeros, step, significant, code: String(significant) + zeros,
    pf, nf: pf / 1000, uf: pf / 1e6 };
}

export function createCodeModel(): StepBasedModel<Digits, ReturnType<typeof decode>, Snapshot> {
  let state = decode({ d1: 1, d2: 0, zeros: 4 }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { state = decode(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: [], message: 'Invalid capacitor code' }] };
      state = decode(p, state.step);
      return { ok: true };
    },
    stepTo(step) { state = decode(state, step); },
    reset() { state = decode(state, 0); },
    snapshot() {
      const { d1, d2, zeros, step } = state;
      return { d1, d2, zeros, step };
    },
    restore(p) { state = decode(p, p.step); },
    dispose() { /* No resources. */ },
  };
}
