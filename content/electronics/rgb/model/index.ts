import { potentiometer, solveCircuit, type CircuitElement } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export const channels = ['red', 'green', 'blue'] as const;
const resistance = { red: 315, green: 275, blue: 175 };
const targets = { free: '', yellow: '#ffff00', cyan: '#00ffff', magenta: '#ff00ff', white: '#ffffff' };
type Goal = keyof typeof targets;
interface Params { red: number; green: number; blue: number; goal: Goal }
export function isGoal(value: unknown): value is Goal {
  return typeof value === 'string' && Object.hasOwn(targets, value);
}
function valid(p: Params) {
  return isGoal(p.goal) && channels.every(c => Number.isInteger(p[c]) && p[c] >= 0 && p[c] <= 100);
}

function measure(p: Params, step: number) {
  if (!valid(p) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid RGB controls');
  const elements: CircuitElement[] = [{ kind: 'voltage', id: 'supply', a: 'plus', b: '0', volts: 5 }];
  for (const color of channels) {
    const tap = color + '-tap';
    elements.push(...potentiometer(color, 'plus', tap, '0', 1000, p[color] / 100),
      { kind: 'resistor', id: color + '-limit', a: tap, b: color, ohms: resistance[color] },
      { kind: 'led', id: color, a: color, b: '0', color });
  }
  const result = solveCircuit({ ground: '0', nodes: ['plus', ...channels, ...channels.map(c => c + '-tap')], elements });
  if (!result.converged) throw new Error('RGB circuit did not converge');
  const branches = channels.map(color => {
    const ma = Math.max(0, result.currents[color]! * 1000);
    return { color, ma, ohms: resistance[color], level: Math.min(255, Math.round(255 * ma / 10)) };
  });
  const hex = '#' + branches.map(b => b.level.toString(16).padStart(2, '0')).join('');
  const { red, green, blue, goal } = p;
  return { red, green, blue, goal, step, branches, hex, target: targets[goal], matched: hex === targets[goal] };
}

export function createRgbModel(): StepBasedModel<Params, ReturnType<typeof measure>, Params & { step: number }> {
  let state = measure({ red: 100, green: 0, blue: 0, goal: 'free' }, 0);
  return {
    kind: 'step-based',
    get state() { return state; },
    init(params) { state = measure(params, 0); },
    setParameters(params) {
      if (!valid(params)) return { ok: false, issues: [{ path: [], message: 'Invalid controls' }] };
      state = measure(params, state.step);
      return { ok: true };
    },
    stepTo(step) { state = measure(state, step); },
    reset() { state = measure(state, 0); },
    snapshot() {
      const { red, green, blue, goal, step } = state;
      return { red, green, blue, goal, step };
    },
    restore(snapshot) { state = measure(snapshot, snapshot.step); },
    dispose() {},
  };
}
