import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export const samples = { copper: 0.001, clip: 0.01, graphite: 5, wood: 1e11, rubber: 1e14 } as const;
export type Material = keyof typeof samples;
export function isMaterial(value: unknown): value is Material {
  return typeof value === 'string' && Object.hasOwn(samples, value);
}
interface Parameters { material: Material }
interface Snapshot extends Parameters { step: number }

function measure(material: Material, step: number) {
  if (!isMaterial(material) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid sample or step');
  const resistance = samples[material];
  const result = solveCircuit({ nodes: ['supply', 'contact'], ground: '0', elements: [
    { kind: 'voltage', id: 'cell', a: 'supply', b: '0', volts: 3 },
    { kind: 'resistor', id: 'sample', a: 'supply', b: 'contact', ohms: resistance },
    { kind: 'resistor', id: 'lamp', a: 'contact', b: '0', ohms: 10 },
  ] });
  if (!result.converged) throw new Error('Sample circuit failed to converge');
  const current = result.currents.lamp!;
  const brightness = Math.min(1, result.power.lamp! / 0.9);
  return { material, step, resistance, current, brightness, lit: brightness >= 0.01 };
}

export function createConductorsModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure('copper', 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init({ material }) { state = measure(material, 0); },
    setParameters({ material }) {
      if (!isMaterial(material)) return { ok: false, issues: [{ path: ['material'], message: 'Unknown sample' }] };
      state = measure(material, state.step);
      return { ok: true };
    },
    stepTo(step) { state = measure(state.material, step); },
    reset() { state = measure(state.material, 0); },
    snapshot() { return { material: state.material, step: state.step }; },
    restore({ material, step }) { state = measure(material, step); },
    dispose() { /* No resources. */ },
  };
}
