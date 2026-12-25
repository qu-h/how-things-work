import { solveCircuit, type Netlist } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export const sizes = [0, 100, 470, 2200];
export const lastStep = 400;
export const interval = 0.0002;
interface Parameters { capacitance: string }
interface Snapshot extends Parameters { step: number }

function trace(capacitance: string) {
  const size = Number(capacitance);
  if (!sizes.includes(size) || String(size) !== capacitance) throw new RangeError('Invalid capacitance');
  const samples: { voltage: number; milliamps: number }[] = [];
  let voltage = 0;
  for (let i = -600; i <= lastStep; i++) {
    const circuit: Netlist = {
      ground: '0',
      nodes: ['ac', 'out', 'led'],
      elements: [
        ...(size ? [{ kind: 'capacitor' as const, id: 'c', a: 'out', b: '0', farads: size * 1e-6 }] : []),
        { kind: 'voltage', id: 'source', a: 'ac', b: '0', volts: 6 * Math.sin(i * interval * 100 * Math.PI) },
        { kind: 'diode', id: 'rectifier', a: 'ac', b: 'out' },
        { kind: 'resistor', id: 'bleed', a: 'out', b: '0', ohms: 100000 },
        { kind: 'resistor', id: 'limit', a: 'out', b: 'led', ohms: 330 },
        { kind: 'led', id: 'light', a: 'led', b: '0', color: 'red' },
      ],
    };
    const result = solveCircuit(circuit, { dt: interval, previous: { c: voltage } });
    if (!result.converged) return null;
    voltage = result.voltages.out!;
    if (i >= 0) samples.push({ voltage, milliamps: Math.max(0, result.currents.light! * 1000) });
  }
  return samples;
}

function initial(capacitance: string) {
  const samples = trace(capacitance);
  return { capacitance, samples, step: 0 };
}

export function createSmoothModel(): StepBasedModel<Parameters, ReturnType<typeof initial>, Snapshot> {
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
