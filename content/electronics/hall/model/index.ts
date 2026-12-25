import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export type Magnet = 'away' | 'south' | 'north';
export function isMagnet(value: unknown): value is Magnet {
  return value === 'away' || value === 'south' || value === 'north';
}

interface Parameters { magnet: Magnet; powered: boolean }
interface Snapshot extends Parameters { step: number }

function measure({ magnet, powered }: Parameters, step: number) {
  if (!isMagnet(magnet) || typeof powered !== 'boolean' || !Number.isSafeInteger(step) || step < 0) {
    throw new RangeError('Invalid Hall sensor parameters or step');
  }
  // Only the near south pole exceeds the positive operate threshold.
  const sinking = powered && magnet === 'south';
  const result = solveCircuit({
    ground: '0', nodes: ['vcc', 'anode', 'out'],
    elements: [
      { kind: 'voltage', id: 'supply', a: 'vcc', b: '0', volts: powered ? 3 : 0 },
      { kind: 'resistor', id: 'limit', a: 'vcc', b: 'anode', ohms: 330 },
      { kind: 'led', id: 'led', a: 'anode', b: 'out', color: 'red' },
      { kind: 'resistor', id: 'pullup', a: 'vcc', b: 'out', ohms: 10000 },
      { kind: 'switch', id: 'hall', a: 'out', b: '0', closed: sinking },
    ],
  });
  if (!result.converged) throw new Error('Hall circuit failed to converge');
  const current = Math.max(0, result.currents.led!);
  return { magnet, powered, step, sinking, current, lit: current > 0.0001,
    voltage: powered ? Math.max(0, result.voltages.out!) : null };
}

export function createHallModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ powered: true, magnet: 'away' }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(parameters) { state = measure(parameters, 0); },
    setParameters(parameters) {
      if (!isMagnet(parameters.magnet)) return { ok: false, issues: [{ path: ['magnet'], message: 'Invalid pole' }] };
      if (typeof parameters.powered !== 'boolean') return { ok: false, issues: [{ path: ['powered'], message: 'Expected boolean' }] };
      state = measure(parameters, state.step);
      return { ok: true };
    },
    stepTo(step) { state = measure(state, step); },
    reset() { state = measure(state, 0); },
    snapshot() { return { magnet: state.magnet, powered: state.powered, step: state.step }; },
    restore(snapshot) { state = measure(snapshot, snapshot.step); },
    dispose() { /* Static circuit. */ },
  };
}
