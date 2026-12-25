import { ldrResistance } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

// Equal slider intervals represent equal ratios of illumination.
export function photoOhms(light: number) {
  if (!Number.isInteger(light) || light < 0 || light > 100) throw new RangeError('Invalid brightness');
  return ldrResistance(10 * 10 ** ((2 - 0.03 * light) / -0.7));
}

export function sensor<P extends object, R extends object>(initial: P, read: (p: P) => R):
  StepBasedModel<P, P & R & { step: number }, { parameters: P; step: number }> {
  let parameters = { ...initial };
  let state = { ...parameters, ...read(parameters), step: 0 };
  function load(p: P, step: number) {
    if (!Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid step');
    state = { ...p, ...read(p), step };
    parameters = { ...p };
  }
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { load(p, 0); },
    setParameters(p) {
      try { load(p, state.step); }
      catch (error) {
        return { ok: false, issues: [{ path: [], message: String(error) }] };
      }
      return { ok: true };
    },
    stepTo(step) { load(parameters, step); },
    reset() { load(parameters, 0); },
    snapshot() { return { parameters: { ...parameters }, step: state.step }; },
    restore(snapshot) { load(snapshot.parameters, snapshot.step); },
    dispose() {},
  };
}
