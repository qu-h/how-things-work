import type { ContinuousModel, ParameterResult } from '@htw/simulation-engine/core/model';
import { solveLinkage } from './linkage';
import { drive, MAINS_HZ, speeds, steadyRpm, windings, type Speed } from './motor';

export { linkage } from './linkage';
export { MAINS_HZ, SYNC_RPM, speeds, windings, type Speed } from './motor';

export const teeth = { wheel: 24, pinion: 10, gear: 30 } as const;
/** Shaft turns per full sweep. The worm has a single thread. */
export const REDUCTION = teeth.wheel * teeth.gear / teeth.pinion;

/** `slowdown`: real seconds shown per simulated second, so that the eye can follow. */
export type Parameters = Readonly<{ speed: Speed; oscillate: boolean; capacitor: boolean; slowdown: number }>;
export const defaults: Parameters = { speed: 'high', oscillate: true, capacitor: true, slowdown: 8 };

/** Seconds on screen for most of a speed change. */
const SPOOL = 0.6;
const TURN = 2 * Math.PI;

type Snapshot = {
  parameters: Parameters; rpm: number;
  /** Radians: mains phase, rotor angle, and rotor angle passed on through the clutch. */
  phase: number; rotor: number; engaged: number;
};

function describe(s: Snapshot) {
  const { parameters: { speed, capacitor } } = s;
  const voltage = drive[speed];
  const crankAngle = s.engaged / REDUCTION;
  return {
    ...s, parameters: { ...s.parameters }, voltage,
    ...windings(voltage, capacitor, s.phase),
    wheelAngle: s.rotor / teeth.wheel, clutchAngle: s.engaged / teeth.wheel, crankAngle,
    ...solveLinkage(crankAngle),
  };
}
export type FanState = ReturnType<typeof describe>;

function validate({ speed, slowdown }: Parameters): ParameterResult {
  if (!speeds.includes(speed)) return { ok: false, issues: [{ path: ['speed'], message: 'Unknown speed.' }] };
  if (!(slowdown >= 1 && Number.isFinite(slowdown)))
    return { ok: false, issues: [{ path: ['slowdown'], message: 'Expected a finite slowdown of at least 1.' }] };
  return { ok: true };
}

const rest = (parameters: Parameters) => describe({ parameters, rpm: 0, phase: 0, rotor: 0, engaged: 0 });

export function createFanModel(): ContinuousModel<Parameters, FanState, Snapshot> {
  let state = rest(defaults);
  return {
    kind: 'continuous',
    get state() { return state; },
    init(p) { state = rest(p); },
    reset() { state = rest(state.parameters); },
    setParameters(p) {
      const result = validate(p);
      if (result.ok) state = describe({ ...state, parameters: p });
      return result;
    },
    step(dt) {
      if (!(dt > 0)) throw new RangeError('Invalid time step');
      const { parameters: p, voltage } = state;
      const target = steadyRpm(voltage, p.capacitor, state.rpm);
      const eased = target + (state.rpm - target) * Math.exp(-dt / SPOOL);
      const rpm = target === 0 && eased < 1 ? 0 : eased;
      const turn = rpm / 60 * TURN * dt / p.slowdown;
      state = describe({
        parameters: p, rpm,
        phase: state.phase + MAINS_HZ * TURN * dt / p.slowdown,
        rotor: state.rotor + turn,
        engaged: state.engaged + (p.oscillate ? turn : 0),
      });
    },
    snapshot: () => ({ parameters: { ...state.parameters }, rpm: state.rpm,
      phase: state.phase, rotor: state.rotor, engaged: state.engaged }),
    restore(s) { state = describe(s); },
    dispose() { /* No external resources. */ },
  };
}
