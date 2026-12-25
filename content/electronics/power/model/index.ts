import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { ContinuousModel } from '@htw/simulation-engine/core/model';

interface Params { voltage: number; resistance: number; rating: string; enabled: boolean }
interface Snapshot extends Params { time: number; heat: number; failed: boolean; trace: readonly (readonly [number, number])[] }
const defaults = { voltage: 3, resistance: 100, rating: 'small', enabled: false };

function valid(p: Params) {
  return [1.5, 3, 4.5].includes(p.voltage) && Number.isInteger(p.resistance)
    && p.resistance >= 10 && p.resistance <= 200 && typeof p.enabled === 'boolean'
    && ['small', 'large'].includes(p.rating);
}

function measure(s: Snapshot) {
  if (!valid(s) || !Number.isFinite(s.time) || s.time < 0 || !Number.isFinite(s.heat)
    || s.heat < 0 || typeof s.failed !== 'boolean') throw new RangeError('Invalid resistor state');
  const result = solveCircuit({ ground: '0', nodes: ['source', 'load'], elements: [
    { kind: 'voltage', id: 'battery', a: 'source', b: '0', volts: s.voltage },
    { kind: 'switch', id: 'contact', a: 'source', b: 'load', closed: s.enabled && !s.failed },
    { kind: 'resistor', id: 'r', a: 'load', b: '0', ohms: s.resistance },
  ] });
  if (!result.converged) throw new Error('Power circuit failed to converge');
  const watts = s.rating === 'small' ? 0.25 : 1;
  const power = result.power.r!;
  return { ...s, watts, power, current: result.currents.r!, target: power / watts };
}

function cold(p: Params) {
  return measure({ ...p, time: 0, heat: 0, failed: false, trace: [[0, 0]] });
}

export function createPowerModel(): ContinuousModel<Params, ReturnType<typeof measure>, Snapshot> {
  let state = cold(defaults);
  return {
    kind: 'continuous',
    get state() { return state; },
    init(p) { state = cold(p); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: [], message: 'Invalid load or supply' }] };
      const replaced = p.rating !== state.rating || p.resistance !== state.resistance;
      state = replaced ? cold(p) : measure({ ...state, ...p });
      return { ok: true };
    },
    step(dt) {
      if (!Number.isFinite(dt) || dt <= 0) throw new RangeError('Invalid time step');
      // Illustrative first-order thermal response. A failed resistor stays open until replaced.
      const heat = state.target + (state.heat - state.target) * Math.exp(-dt / 4);
      const failed = state.failed || heat >= 2;
      const time = state.time + dt;
      const trace = [...state.trace.slice(-100), [time, heat * 100] as const];
      const next = { ...state, time, heat, failed, trace };
      state = failed !== state.failed ? measure(next) : next;
    },
    reset() { state = cold(state); },
    snapshot() { return { ...state }; },
    restore(s) { state = measure(s); },
    dispose() {},
  };
}
