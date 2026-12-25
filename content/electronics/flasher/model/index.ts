import { LED_VF, solveCircuit, type Netlist } from '@htw/simulation-engine/core/circuit';
import type { ContinuousModel } from '@htw/simulation-engine/core/model';

export const dt = 0.01;
const threshold = 0.7;
type Params = { c1: number; c2: number; power: boolean };
type Snapshot = { parameters: Params; seconds: number };

function valid(p: Params) {
  return typeof p.power === 'boolean' &&
    [p.c1, p.c2].every(c => Number.isInteger(c) && c >= 22 && c <= 100);
}

// With the conducting collector clamped, the opposite base sees a simple RC.
// Its starting voltage follows the collector drop through the coupling capacitor.
function phase(color: 'red' | 'green', microfarads: number) {
  const saturation = 0.2;
  const circuit: Netlist = {
    ground: '0', nodes: ['supply', 'base', 'collector'],
    elements: [
      { kind: 'voltage', id: 'cell', a: 'supply', b: '0', volts: 3 },
      { kind: 'voltage', id: 'clamp', a: 'collector', b: '0', volts: saturation },
      { kind: 'resistor', id: 'bias', a: 'supply', b: 'base', ohms: 47000 },
      { kind: 'capacitor', id: 'cap', a: 'base', b: 'collector', farads: microfarads * 1e-6 },
    ],
  };
  let base = threshold - (3 - LED_VF[color] - saturation);
  const samples: number[] = [];
  while (base < threshold && samples.length < 500) {
    samples.push(base);
    const next = solveCircuit(circuit, { dt, previous: { cap: base - saturation } });
    if (!next.converged) return null;
    base = next.voltages.base!;
  }
  return base >= threshold ? samples : null;
}

function cycle(p: Params) {
  const red = phase('red', p.c1);
  const green = phase('green', p.c2);
  if (!red || !green) throw new Error('RC phase failed to converge');
  const points = [
    ...red.map(q2 => ({ q1: threshold, q2 })),
    ...green.map(q1 => ({ q1, q2: threshold })),
  ];
  return { points, redTicks: red.length, greenTicks: green.length };
}

function observe(parameters: Params, seconds: number, trace: ReturnType<typeof cycle>) {
  const tick = Math.floor(seconds / dt + 1e-8) % trace.points.length;
  const red = parameters.power && tick < trace.redTicks;
  const green = parameters.power && !red;
  const bases = parameters.power ? trace.points[tick]! : { q1: 0, q2: 0 };
  return { parameters, seconds, trace, tick, red, green, ...bases };
}

export function createFlasherModel(): ContinuousModel<Params, ReturnType<typeof observe>, Snapshot> {
  const defaults = { c1: 47, c2: 47, power: false };
  let state = observe(defaults, 0, cycle(defaults));
  function load(p: Params, seconds: number) {
    if (!valid(p) || !Number.isFinite(seconds) || seconds < 0) throw new RangeError('Invalid flasher state');
    const old = state.parameters;
    const trace = p.c1 === old.c1 && p.c2 === old.c2 ? state.trace : cycle(p);
    state = observe({ ...p }, seconds, trace);
  }
  return {
    kind: 'continuous',
    get state() { return state; },
    init(p) { load(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: [], message: 'Expected power and 22–100 µF' }] };
      load(p, 0);
      return { ok: true };
    },
    step(interval) {
      if (!(interval > 0)) throw new RangeError('Invalid interval');
      if (state.parameters.power) load(state.parameters, state.seconds + interval);
    },
    reset() { load(state.parameters, 0); },
    snapshot() { return { parameters: { ...state.parameters }, seconds: state.seconds }; },
    restore(s) { load(s.parameters, s.seconds); },
    dispose() {},
  };
}
