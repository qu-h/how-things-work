import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters { build: 'bridge' | 'one'; speed: 'slow' | 'real' }
type Snapshot = Parameters & { step: number };

function valid(p: Parameters) {
  return (p.build === 'bridge' || p.build === 'one') && (p.speed === 'slow' || p.speed === 'real');
}

export const samples = 40;
export const interval = 1 / (50 * samples);

function point(bridge: boolean, index: number) {
  const volts = 6 * Math.sin(2 * Math.PI * index / samples);
  const low = bridge ? 'low' : 'B';
  const diode = (id: string, a: string, b: string) => ({ kind: 'diode' as const, id, a, b });
  const r = solveCircuit({ ground: 'B', nodes: bridge ? ['A', 'high', 'led', 'low'] : ['A', 'high', 'led'],
    elements: [
      { kind: 'voltage', id: 'ac', a: 'A', b: 'B', volts },
      diode('d1', 'A', 'high'),
      ...(bridge ? [diode('d2', 'low', 'B'), diode('d3', 'B', 'high'), diode('d4', 'low', 'A')] : []),
      { kind: 'resistor', id: 'limit', a: 'high', b: 'led', ohms: 220 },
      { kind: 'led', id: 'red', a: 'led', b: low, color: 'red' },
      { kind: 'resistor', id: 'meter', a: 'led', b: low, ohms: 1e7 },
    ] });
  if (!r.converged) throw new Error('Rectifier failed to converge');
  return { volts, ma: Math.max(0, r.currents.red! * 1000) };
}

// No energy storage. Reuse the solved period for every cycle and rewind.
function period(bridge: boolean) {
  const trace = Array.from({ length: samples }, (_, i) => point(bridge, i));
  const average = trace.reduce((sum, p) => sum + p.ma, 0) / samples;
  return { trace: [...trace, trace[0]!], average };
}

const waves = { bridge: period(true), one: period(false) };

function measure({ build, speed }: Parameters, step: number) {
  const phase = step % samples;
  const wave = waves[build];
  const { volts, ma } = wave.trace[phase]!;
  const path = ma < 0.01 ? '' : build === 'one' ? 'D1' : volts > 0 ? 'D1 + D2' : 'D3 + D4';
  return { build, speed, step, phase, volts, ma, path, ...wave };
}

export function createRectifierModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ build: 'bridge', speed: 'slow' }, 0);
  function load(p: Parameters, step: number) {
    if (!valid(p) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid circuit settings');
    state = measure(p, step);
  }
  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { load(p, 0); },
    setParameters(p) {
      if (!valid(p)) return { ok: false, issues: [{ path: [], message: 'Invalid circuit settings' }] };
      load(p, state.step);
      return { ok: true };
    },
    stepTo(step) { load(state, step); },
    reset() { load(state, 0); },
    snapshot() {
      const { build, speed, step } = state;
      return { build, speed, step };
    },
    restore(p) { load(p, p.step); },
    dispose() { /* No external resources. */ },
  };
}
