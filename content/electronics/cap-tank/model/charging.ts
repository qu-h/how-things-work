import { solveCircuit, type Netlist } from '@htw/simulation-engine/core/circuit';
import type { ContinuousModel } from '@htw/simulation-engine/core/model';

export const dt = 0.01;
export const lastStep = 2000;

interface Setup {
  circuit: Netlist;
}
export interface Reading {
  voltage: number;
  current: number;
  previous: Record<string, number>;
}
interface State<P> extends Reading {
  parameters: P;
  step: number;
  error: boolean;
  points: readonly (readonly [number, number])[];
}

// All three experiments measure the input of a capacitor bank at node "out".
export function charging<P extends object>(
  defaults: P, valid: (p: P) => boolean, build: (p: P) => Setup,
  trace: (reading: Reading) => number,
): ContinuousModel<P, State<P>, State<P>> {
  const start = (parameters: P): State<P> => ({
    parameters: { ...parameters }, step: 0, voltage: 0, current: 0,
    previous: {}, points: [], error: false,
  });
  let state = start(defaults);
  let setup = build(defaults);
  function load(next: State<P>) {
    if (!valid(next.parameters)) throw new RangeError('Invalid charging parameters');
    setup = build(next.parameters);
    state = structuredClone(next);
  }
  return {
    kind: 'continuous',
    get state() { return state; },
    init(p) { load(start(p)); },
    reset() { state = start(state.parameters); },
    snapshot() { return structuredClone(state); },
    restore: load,
    dispose() {},
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: [], message: 'Invalid charging parameters' }] };
      load(start(p));
      return { ok: true };
    },
    step(interval) {
      if (interval !== dt) throw new RangeError('Expected a 10 ms interval');
      const result = solveCircuit(setup.circuit, { dt, previous: state.previous });
      if (!result.converged) {
        state = { ...state, error: true };
        return;
      }
      const volts = (node: string) => node === '0' ? 0 : result.voltages[node]!;
      const previous: Record<string, number> = {};
      for (const part of setup.circuit.elements) {
        if (part.kind === 'capacitor') previous[part.id] = volts(part.a) - volts(part.b);
      }
      const reading = { previous, voltage: volts('out'), current: result.currents.limit! * 1000 };
      const step = state.step + 1;
      const points = step === 1 || step % 10 === 0
        ? [...state.points, [step * dt, trace(reading)] as const] : state.points;
      state = { ...state, ...reading, step, points, error: false };
    },
  };
}
