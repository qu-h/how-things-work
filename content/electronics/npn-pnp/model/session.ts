import { solveCircuit, type Netlist } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export interface Input { power: boolean; pressed: boolean }
type Sample<P> = { parameters: P; step: number };

function measure(net: Netlist) {
  const result = solveCircuit(net);
  if (!result.converged) return null;
  const led = Math.max(0, result.currents.led!);
  return {
    led, base: result.baseCurrents.q1!, collector: result.currents.q1!,
    output: result.voltages.out!, glow: Math.min(1, Math.sqrt(led / 0.006)),
  };
}

export function switchSession<P extends Input>(
  initial: P, valid: (p: P) => boolean, circuit: (p: P) => Netlist,
): StepBasedModel<P, Sample<P> & { reading: ReturnType<typeof measure>; failed: boolean }, Sample<P>> {
  function sample(parameters: P, step: number) {
    if (!Number.isSafeInteger(step) || step < 0 || typeof parameters.power !== 'boolean'
      || typeof parameters.pressed !== 'boolean' || !valid(parameters)) throw new RangeError('Invalid switch state');
    const reading = measure(circuit(parameters));
    return { parameters: { ...parameters }, step, reading, failed: !reading };
  }
  let state = sample(initial, 0);
  function update(p: P, step: number) {
    const next = sample(p, step);
    state = next.failed ? { ...state, failed: true } : next;
  }
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { update(p, 0); },
    setParameters(p) {
      if (!valid(p) || typeof p.power !== 'boolean' || typeof p.pressed !== 'boolean')
        return { ok: false, issues: [{ path: [], message: 'Invalid switch input' }] };
      update(p, state.step);
      return { ok: true };
    },
    stepTo(step) { update(state.parameters, step); },
    reset() { update(state.parameters, 0); },
    snapshot() { return { parameters: { ...state.parameters }, step: state.step }; },
    restore({ parameters, step }) { update(parameters, step); },
    dispose() {},
  };
}
