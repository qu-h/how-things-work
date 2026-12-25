import type { ParameterResult, StepBasedModel } from '@htw/simulation-engine/core/model';

export function before(total: number) {
  const free = total >= 50;
  const fee = free ? 0 : 5;
  return total + fee;
}

export function shipping(total: number) {
  const free = total >= 50;
  const fee = free ? 0 : 5;
  return fee;
}

export function after(total: number) {
  const fee = shipping(total);
  return total + fee;
}

export const stages = ['select', 'extract', 'replace', 'verify'] as const;
interface Inputs { readonly total: number }
interface Snapshot extends Inputs { readonly step: number }

function validate(total: number): ParameterResult {
  return Number.isInteger(total) && total >= 0 && total <= 100
    ? { ok: true }
    : { ok: false, issues: [{ path: ['total'], message: 'Expected an integer from 0 to 100.' }] };
}

function compare(total: number, step: number) {
  if (!Number.isInteger(step) || step < 0 || step >= stages.length || !validate(total).ok) {
    throw new RangeError('Invalid extraction stage or subtotal');
  }
  return { total, step, before: before(total), after: after(total), fee: shipping(total) };
}

export function createExtractModel(): StepBasedModel<Inputs, ReturnType<typeof compare>, Snapshot> {
  let state = compare(49, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init({ total }) { state = compare(total, 0); },
    stepTo(step) { state = compare(state.total, step); },
    reset() { state = compare(state.total, 0); },
    snapshot() { return { total: state.total, step: state.step }; },
    restore({ total, step }) { state = compare(total, step); },
    setParameters({ total }) {
      const result = validate(total);
      if (result.ok) state = compare(total, state.step);
      return result;
    },
    dispose() { /* No external resources. */ },
  };
}
