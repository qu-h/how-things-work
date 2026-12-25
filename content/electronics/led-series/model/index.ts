import { solveCircuit, LED_VF } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export type Color = keyof typeof LED_VF;
export function isColor(value: unknown): value is Color {
  return typeof value === 'string' && Object.hasOwn(LED_VF, value);
}
interface Params { cells: number; color2: Color }
function valid({ cells, color2 }: Params) {
  return (cells === 2 || cells === 3) && isColor(color2);
}

function measure({ cells, color2 }: Params, step: number) {
  if (!valid({ cells, color2 }) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid series circuit');
  const volts = cells * 1.5;
  // At 10 mA the internal 5 Ω adds 50 mV to the red junction drop.
  const result = solveCircuit({ ground: '0', nodes: ['source', 'first', 'second'], elements: [
    { kind: 'voltage', id: 'battery', a: 'source', b: '0', volts },
    { kind: 'resistor', id: 'limit', a: 'source', b: 'first', ohms: 50 },
    { kind: 'led', id: 'one', a: 'first', b: 'second', color: 'red', forward: 1.95 },
    { kind: 'led', id: 'two', a: 'second', b: '0', color: color2, forward: color2 === 'red' ? 1.95 : LED_VF[color2] },
  ] });
  if (!result.converged) throw new Error('Series circuit did not converge');
  const first = result.voltages.first!;
  const second = result.voltages.second!;
  const ma = result.currents.one! * 1000;
  return { cells, color2, step, volts, drops: [volts - first, first - second, second],
    ma, glow: ma < 0.1 ? 0 : Math.min(1, Math.sqrt(ma / 10)) };
}

export function createSeriesLedModel(): StepBasedModel<Params, ReturnType<typeof measure>, Params & { step: number }> {
  let state = measure({ cells: 2, color2: 'red' }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(params) { state = measure(params, 0); },
    setParameters(params) {
      if (!valid(params)) return { ok: false, issues: [{ path: [], message: 'Invalid controls' }] };
      state = measure(params, state.step);
      return { ok: true };
    },
    stepTo(step) { state = measure(state, step); },
    reset() { state = measure(state, 0); },
    snapshot() {
      const { cells, color2, step } = state;
      return { cells, color2, step };
    },
    restore(snapshot) { state = measure(snapshot, snapshot.step); },
    dispose() {},
  };
}
