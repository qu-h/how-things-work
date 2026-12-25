import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export interface Input { power: boolean; setting: number }
type Snapshot = Input & { step: number };
const beta = 200;

function solve(power: boolean, resistance: number | null) {
  const result = solveCircuit({
    ground: '0', nodes: ['supply', 'base', 'anode', 'collector'],
    elements: [
      { kind: 'voltage', id: 'cell', a: 'supply', b: '0', volts: power ? 3 : 0 },
      // With the button released a weak leakage path fixes the otherwise floating base.
      { kind: 'resistor', id: 'rb', a: resistance === null ? '0' : 'supply', b: 'base', ohms: resistance ?? 1e9 },
      { kind: 'resistor', id: 'limit', a: 'supply', b: 'anode', ohms: 220 },
      { kind: 'led', id: 'light', color: 'red', forward: 1.9, a: 'anode', b: 'collector' },
      { kind: 'npn', id: 'q', a: 'collector', b: '0', base: 'base', beta },
    ],
  });
  if (!result.converged) return null;
  const ib = result.baseCurrents.q! * 1e6;
  const ic = result.currents.q! * 1000;
  return { ib, ic, saturated: ic + 1e-6 < beta * ib / 1000 };
}

// The three activities share one load. The button disconnects the entire drive branch.
const limit = solve(true, 47000)?.ic;
export function makeLab(initial: number, valid: (value: number) => boolean,
  resistanceFor: (value: number) => number | null) {
  function measure({ power, setting }: Input, step: number) {
    if (!valid(setting) || typeof power !== 'boolean' || !Number.isSafeInteger(step) || step < 0)
      throw new RangeError('Invalid transistor parameters');
    const resistance = resistanceFor(setting);
    const reading = solve(power, resistance);
    if (!reading || !limit) throw new Error('No DC operating point');
    return { power, setting, step, resistance, ...reading, limit, knee: limit * 1000 / beta };
  }
  return function createModel(): StepBasedModel<Input, ReturnType<typeof measure>, Snapshot> {
    let state = measure({ power: true, setting: initial }, 0);
    return {
      kind: 'step-based',
      get state() { return state; },
      init(input) { state = measure(input, 0); },
      setParameters(input) {
        try { state = measure(input, state.step); }
        catch { return { ok: false, issues: [{ path: ['setting'], message: 'Invalid DC operating point' }] }; }
        return { ok: true };
      },
      stepTo(step) { state = measure(state, step); },
      reset() { state = measure(state, 0); },
      snapshot() {
        const { power, setting, step } = state;
        return { power, setting, step };
      },
      restore(snapshot) { state = measure(snapshot, snapshot.step); },
      dispose() {},
    };
  };
}

export const createControlModel = makeLab(50,
  value => Number.isInteger(value) && value >= 0 && value <= 100,
  value => 100000 + Math.round(1e6 * (10 ** (2 * (1 - value / 100)) - 1) / 99));
