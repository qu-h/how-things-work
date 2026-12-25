import type { StepBasedModel } from '@htw/simulation-engine/core/model';
import { oscillation } from '../../astable/model';

interface Parameters { pot: number; sound: boolean }

function measure({ pot, sound }: Parameters, step: number) {
  const r2 = 1 + (100 - pot) / 10; // kΩ
  // The astable's divider thresholds scale with supply, so the timing is unchanged at 3 V.
  const { high, low } = oscillation({ r: 1, second: r2, c: 0.1 });
  const frequency = 1 / (high + low);
  const midi = Math.round(69 + 12 * Math.log2(frequency / 440));
  const pitch = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][midi % 12]!;
  const note = midi <= 108 ? pitch + (Math.floor(midi / 12) - 1) : null;
  return { pot, sound, step, r2, high, low, frequency, note };
}

interface Snapshot extends Parameters { step: number }

function valid(p: Parameters) {
  return Number.isInteger(p.pot) && p.pot >= 0 && p.pot <= 100 && typeof p.sound === 'boolean';
}

export function createToneModel(): StepBasedModel<Parameters, ReturnType<typeof measure>, Snapshot> {
  let state = measure({ pot: 50, sound: false }, 0);
  function restore({ step, ...params }: Snapshot) {
    if (!valid(params) || !Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid timer settings');
    state = measure(params, step);
  }
  function snapshot() {
    return { pot: state.pot, sound: state.sound, step: state.step };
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
