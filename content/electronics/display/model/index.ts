import { solveCircuit, type CircuitElement } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

const patterns = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
interface Parameters { digit: number }
interface Snapshot extends Parameters { step: number }

function valid(digit: number) {
  return Number.isInteger(digit) && digit >= 0 && digit <= 9;
}

function decode(digit: number, step: number) {
  if (!valid(digit) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid digit or step');
  const labels = Array.from('abcdefg');
  const elements: CircuitElement[] = [{ kind: 'voltage', id: 'rail', a: 'plus', b: '0', volts: 5 }];
  for (const name of labels) {
    const high = patterns[digit]!.includes(name);
    elements.push(
      { kind: 'resistor', id: 'r-' + name, a: high ? 'plus' : '0', b: name, ohms: 1000 },
      { kind: 'led', id: 'led-' + name, a: name, b: '0', color: 'red' },
    );
  }
  const result = solveCircuit({ ground: '0', nodes: ['plus', ...labels], elements });
  if (!result.converged) throw new Error('Display circuit did not converge');
  const segments = labels.map(name => {
    const current = result.currents['led-' + name]!;
    return { name, current, lit: current > 0.001 };
  });
  return { digit, step, segments, bcd: digit.toString(2).padStart(4, '0'), current: -result.currents.rail! };
}

export function createDisplayModel(): StepBasedModel<Parameters, ReturnType<typeof decode>, Snapshot> {
  let state = decode(5, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init({ digit }) { state = decode(digit, 0); },
    setParameters({ digit }) {
      if (!valid(digit)) return { ok: false, issues: [{ path: ['digit'], message: 'Expected an integer from 0 to 9' }] };
      state = decode(digit, state.step);
      return { ok: true };
    },
    stepTo(step) { state = decode(state.digit, step); },
    reset() { state = decode(state.digit, 0); },
    snapshot() { return { digit: state.digit, step: state.step }; },
    restore({ digit, step }) { state = decode(digit, step); },
    dispose() {},
  };
}
