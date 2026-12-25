import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

function indicator(high: boolean) {
  const result = solveCircuit({ ground: '0', nodes: ['out', 'anode'], elements: [
    { kind: 'voltage', id: 'driver', a: 'out', b: '0', volts: high ? 3 : 0 },
    { kind: 'resistor', id: 'limit', a: 'out', b: 'anode', ohms: 330 },
    { kind: 'led', id: 'light', a: 'anode', b: '0', color: 'red' },
  ] });
  if (!result.converged) throw new Error('LED circuit failed to converge');
  return result.currents.light! * 1000;
}

const builds = ['nand', 'not', 'and', 'or'] as const;
type Build = typeof builds[number];
export function isBuild(value: unknown): value is Build {
  return builds.some(build => value === build);
}
interface Params { a: boolean; b: boolean; build: Build }

function network(a: boolean, b: boolean, build: Build) {
  const gates: string[] = [];
  function nand(x: boolean, y: boolean) {
    const out = !(x && y);
    gates.push(`${+x} NAND ${+y} → ${+out}`);
    return out;
  }
  const invert = (x: boolean) => nand(x, x);
  const y = build === 'not' ? invert(a) : build === 'and' ? invert(nand(a, b))
    : build === 'or' ? nand(invert(a), invert(b)) : nand(a, b);
  return { gates, y };
}

function measure({ a, b, build }: Params, step: number) {
  const { gates, y } = network(a, b, build);
  const rows = [false, true].flatMap(x => (build === 'not' ? [false] : [false, true])
    .map(z => ({ a: x, b: z, y: network(x, z, build).y })));
  return { a, b, build, step, gates, y, rows, ma: indicator(y) };
}

type State = ReturnType<typeof measure>;
const initial = { a: true, b: false, build: 'nand' } as const;

export function createNandModel(): StepBasedModel<Params, State, State> {
  let state = measure(initial, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { state = measure(p, 0); },
    setParameters(p) {
      if (!(typeof p.a === 'boolean' && typeof p.b === 'boolean' && isBuild(p.build))) return { ok: false, issues: [{ path: [], message: 'Invalid input' }] };
      state = measure(p, state.step);
      return { ok: true };
    },
    stepTo(step) {
      if (!Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid step');
      state = { ...state, step };
    },
    reset() { state = measure(state, 0); },
    snapshot() { return measure(state, state.step); },
    restore(saved) { state = measure(saved, saved.step); },
    dispose() {},
  };
}
