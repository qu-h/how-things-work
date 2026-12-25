import { solveCircuit, type Netlist } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export const choices = ["closed","open","short","series","parallel","mixed"] as const;
type Choice = typeof choices[number];
export function isChoice(value: unknown): value is Choice {
  return choices.some(option => option === value);
}

interface Parameters { type: Choice }
interface Snapshot extends Parameters { step: number }

function valid(p: Parameters) {
  return isChoice(p.type);
}

function measure(p: Parameters, step: number) {
  if (!valid(p) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid configuration or step');
  const { type } = p;
  const split = type === 'parallel' || type === 'mixed';
  const extra = type === 'series' || type === 'mixed';
  const input = extra ? 'junction' : 'load';
  const elements: Netlist['elements'][number][] = [
    { kind: 'voltage', id: 'source', a: 's', b: '0', volts: 3 },
    { kind: 'switch', id: 'contact', a: 's', b: 'contact', closed: type !== 'open' },
    { kind: 'resistor', id: 'internal', a: 'contact', b: 'load', ohms: 1 },
    { kind: 'resistor', id: 'a', a: input, b: '0', ohms: 10 },
  ];
  if (extra) elements.push({ kind: 'resistor', id: 'b', a: 'load', b: input, ohms: 10 });
  if (split) elements.push({ kind: 'resistor', id: 'c', a: input, b: '0', ohms: 10 });
  // A finite bypass keeps the ideal voltage source well posed.
  if (type === 'short') elements.push({ kind: 'resistor', id: 'bypass', a: 'load', b: '0', ohms: 0.1 });
  const result = solveCircuit({ nodes: extra ? ['s','contact','load','junction'] : ['s','contact','load'], ground: '0', elements });
  if (!result.converged) throw new Error('Circuit did not converge');
  return { type, step, extra, split, total: Math.abs(result.currents.source!), currents: result.currents, power: result.power };
}

export function createModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ type: choices[0] }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { state = measure(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: ['type'], message: 'Invalid selection' }] };
      state = measure(p, state.step);
      return { ok: true };
    },
    stepTo(step) { state = measure(state, step); },
    reset() { state = measure(state, 0); },
    snapshot() { return { type: state.type, step: state.step }; },
    restore(p) { state = measure(p, p.step); },
    dispose() { /* Stateless solver. */ },
  };
}
