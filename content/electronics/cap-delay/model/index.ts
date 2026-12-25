import { solveCircuit, type Netlist } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export const sizes = [100, 470, 1000];
export const lastStep = 600;
export const interval = 0.01;
interface Parameters { capacitance: string }
interface Snapshot extends Parameters { step: number }

function trace(capacitance: string) {
  const size = Number(capacitance);
  if (!sizes.includes(size) || String(size) !== capacitance) throw new RangeError('Invalid capacitance');
  const samples: { voltage: number; milliamps: number }[] = [];
  let voltage = 3;
  for (let i = 0; i <= lastStep; i++) {
    const circuit: Netlist = {
      ground: '0',
      nodes: ['supply', 'out', 'base', 'led', 'collector'],
      elements: [
        { kind: 'capacitor', id: 'c', a: 'out', b: '0', farads: size * 1e-6 },
        { kind: 'voltage', id: 'supply', a: 'supply', b: '0', volts: 3 },
        { kind: 'switch', id: 'button', a: 'supply', b: 'out', closed: i === 0 },
        { kind: 'resistor', id: 'drive', a: 'out', b: 'base', ohms: 10000 },
        { kind: 'npn', id: 'q', a: 'collector', b: '0', base: 'base' },
        { kind: 'resistor', id: 'limit', a: 'supply', b: 'led', ohms: 150 },
        { kind: 'led', id: 'light', a: 'led', b: 'collector', color: 'red' },
        // A weak shunt defines collector potential even with the LED off.
        { kind: 'resistor', id: 'shunt', a: 'led', b: 'collector', ohms: 100000 },
      ],
    };
    const result = solveCircuit(circuit, { dt: interval, previous: { c: voltage } });
    if (!result.converged) return null;
    voltage = result.voltages.out!;
    samples.push({ voltage, milliamps: Math.max(0, result.currents.light! * 1000) });
  }
  return samples;
}

function initial(capacitance: string) {
  const samples = trace(capacitance);
  return { capacitance, samples, step: 0 };
}

export function createDelayModel(): StepBasedModel<Parameters, ReturnType<typeof initial>, Snapshot> {
  let state = initial('470');
  function restore({ capacitance, step }: Snapshot) {
    if (!Number.isInteger(step) || step < 0 || step > lastStep) throw new RangeError('Invalid step');
    const data = capacitance === state.capacitance ? state : initial(capacitance);
    state = { ...data, step };
  }
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { restore({ ...p, step: 0 }); },
    setParameters({ capacitance }) {
      if (!sizes.some(n => String(n) === capacitance)) {
        return { ok: false, issues: [{ path: ['capacitance'], message: 'Unknown capacitance' }] };
      }
      restore({ capacitance, step: state.step });
      return { ok: true };
    },
    stepTo(step) { restore({ capacitance: state.capacitance, step }); },
    reset() { state = { ...state, step: 0 }; },
    snapshot() { return { capacitance: state.capacitance, step: state.step }; },
    restore,
    dispose() { /* No resources. */ },
  };
}
