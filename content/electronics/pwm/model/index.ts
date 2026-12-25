import type { StepBasedModel } from '@htw/simulation-engine/core/model';
import { solveCircuit } from '@htw/simulation-engine/core/circuit';

interface Parameters { pot: number }

const led = solveCircuit({ ground: '0', nodes: ['out', 'anode'], elements: [
  { kind: 'voltage', id: 'timer', a: 'out', b: '0', volts: 3 },
  { kind: 'resistor', id: 'limit', a: 'out', b: 'anode', ohms: 220 },
  { kind: 'led', id: 'red', a: 'anode', b: '0', color: 'red' },
] });
if (!led.converged) throw new Error('LED operating point unavailable');
const peak = led.currents.red! * 1000;

// Both diode paths traverse 1–2 V, approaching 2.3 V or 0.7 V respectively.
const secondsPerOhm = 100e-9 * Math.log(1.3 / 0.3);
function measure({ pot }: Parameters, step: number) {
  const charge = 1000 + pot * 100;
  const discharge = 11000 - charge;
  const high = charge * secondsPerOhm;
  const low = discharge * secondsPerOhm;
  const duty = charge / 11000;
  return { pot, step, charge, discharge, high, low, duty, peak,
    frequency: 1 / (high + low), average: duty * peak, voltage: 3 * duty };
}

interface Snapshot extends Parameters { step: number }

function valid(p: Parameters) {
  return Number.isInteger(p.pot) && p.pot >= 0 && p.pot <= 100;
}

export function createPwmModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ pot: 40 }, 0);
  function restore({ step, ...params }: Snapshot) {
    if (!valid(params) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid timer settings');
    state = measure(params, step);
  }
  function snapshot() {
    return { pot: state.pot, step: state.step };
  }
  return {
    kind: 'step-based',
    get state() { return state; },
    init(params) { restore({ ...params, step: 0 }); },
    setParameters(params) {
      const next = { ...snapshot(), ...params };
      if (!valid(next)) return { ok: false, issues: [{ path: ['pot'], message: 'Invalid timer settings' }] };
      restore(next);
      return { ok: true };
    },
    stepTo(step) { restore({ ...snapshot(), step }); },
    reset() { restore({ ...snapshot(), step: 0 }); },
    snapshot, restore,
    dispose() {},
  };
}
