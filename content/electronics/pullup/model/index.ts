import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { pull: 'down' | 'up' | 'none'; pressed: boolean }
type Snapshot = Parameters & { step: number };

function valid({ pull, pressed }: Parameters) {
  return (pull === 'down' || pull === 'up' || pull === 'none') && typeof pressed === 'boolean';
}

function measure(parameters: Parameters, step: number) {
  if (!valid(parameters) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid pullup parameters or step');
  const { pull, pressed } = parameters;
  // An isolated gate has no unique DC solution. Do not invent a voltage or LED state.
  if (pull === 'none' && !pressed) {
    return { pull, pressed, step, voltage: null, lit: null, pullCurrent: 0, ledCurrent: null };
  }
  const supply = { kind: 'voltage', id: 'cell', a: 'plus', b: '0', volts: 3 } as const;
  const input = solveCircuit({ ground: '0', nodes: ['plus', 'gate'], elements: [
    supply,
    { kind: 'switch', id: 'button', a: 'gate', b: pull === 'up' ? '0' : 'plus', closed: pressed },
    ...(pull === 'none' ? [] : [
      { kind: 'resistor' as const, id: 'bias', a: 'gate', b: pull === 'up' ? 'plus' : '0', ohms: 10000 },
    ]),
  ] });
  if (!input.converged) throw new Error('Gate circuit failed to converge');
  const voltage = input.voltages.gate!;
  // Ideal high-impedance MOSFET gate, driven only at the two rails.
  const lit = voltage > 1.5;
  const pullCurrent = Math.abs(input.currents.bias ?? 0);
  // With an open channel there is no closed path through the LED.
  if (!lit) return { pull, pressed, step, voltage, lit, pullCurrent, ledCurrent: 0 };
  const output = solveCircuit({ ground: '0', nodes: ['plus', 'anode', 'drain'], elements: [
    supply,
    { kind: 'resistor', id: 'limit', a: 'plus', b: 'anode', ohms: 220 },
    { kind: 'led', id: 'lamp', a: 'anode', b: 'drain', color: 'red' },
    { kind: 'switch', id: 'channel', a: 'drain', b: '0', closed: lit },
  ] });
  if (!output.converged) throw new Error('LED circuit failed to converge');
  return { pull, pressed, step, voltage, lit, pullCurrent, ledCurrent: output.currents.lamp! };
}

export function createPullupModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ pull: 'down', pressed: false }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(parameters) { state = measure(parameters, 0); },
    setParameters(parameters) {
      if (!valid(parameters)) return { ok: false, issues: [{ path: [], message: 'Invalid pullup parameters' }] };
      state = measure(parameters, state.step);
      return { ok: true };
    },
    stepTo(step) { state = measure(state, step); },
    reset() { state = measure(state, 0); },
    snapshot() {
      const { pull, pressed, step } = state;
      return { pull, pressed, step };
    },
    restore(snapshot) { state = measure(snapshot, snapshot.step); },
    dispose() { /* No external resources. */ },
  };
}
