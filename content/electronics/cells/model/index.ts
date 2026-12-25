import { solveCircuit, type Netlist } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export const choices = ["series","one","parallel"] as const;
type Choice = typeof choices[number];
export function isChoice(value: unknown): value is Choice {
  return choices.some(option => option === value);
}

interface Parameters { cells: Choice }
interface Snapshot extends Parameters { step: number }

function valid(p: Parameters) {
  return isChoice(p.cells);
}

function measure(p: Parameters, step: number) {
  if (!valid(p) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid configuration or step');
  const { cells } = p;
  // Identical ideal cells in parallel share equally by symmetry.
  const volts = cells === 'series' ? 3 : 1.5;
  const hours = step / 10;
  const result = solveCircuit({ nodes: ['s'], ground: '0', elements: [
    { kind: 'voltage', id: 'pack', a: 's', b: '0', volts },
    { kind: 'resistor', id: 'lamp', a: 's', b: '0', ohms: 10 },
  ] });
  if (!result.converged) throw new Error('Pack did not converge');
  const load = result.currents.lamp!;
  const share = cells === 'parallel' ? load / 2 : load;
  const lifetime = 1.5 / share; // 1.5 Ah per cell
  const remaining = Math.max(0, 1 - hours / lifetime);
  return { cells, step, hours, lifetime, remaining, volts: remaining ? volts : 0,
    current: remaining ? load : 0, perCell: remaining ? share : 0,
    brightness: remaining ? result.power.lamp! / 0.9 : 0 };
}

export function createModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ cells: choices[0] }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { state = measure(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: ['cells'], message: 'Invalid selection' }] };
      state = measure(p, state.step);
      return { ok: true };
    },
    stepTo(step) { state = measure(state, step); },
    reset() { state = measure(state, 0); },
    snapshot() { return { cells: state.cells, step: state.step }; },
    restore(p) { state = measure(p, p.step); },
    dispose() { /* Stateless solver. */ },
  };
}
