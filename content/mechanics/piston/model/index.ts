import type { ContinuousModel, ParameterResult } from '@htw/simulation-engine/core/model';

export const defaults = { radius: 30, length: 100, rpm: 30 };
export type Parameters = Readonly<typeof defaults>;
type Snapshot = { parameters: Parameters; degrees: number };

function validate({ radius, length, rpm }: Parameters): ParameterResult {
  if (!(radius > 0 && length > radius && Number.isFinite(length)))
    return { ok: false, issues: [{ path: ['length'], message: 'Expected finite length > radius > 0.' }] };
  if (!(rpm > 0 && Number.isFinite(rpm)))
    return { ok: false, issues: [{ path: ['rpm'], message: 'Expected positive finite rpm.' }] };
  return { ok: true };
}

export function pose(parameters: Parameters, degrees: number) {
  const check = validate(parameters);
  if (!check.ok || !Number.isFinite(degrees)) throw new RangeError('Invalid slider-crank geometry or angle');
  const { radius, length } = parameters;
  const angle = degrees * Math.PI / 180;
  const pinX = radius * Math.cos(angle);
  const pinY = radius * Math.sin(angle);
  const x = pinX + Math.sqrt(length ** 2 - pinY ** 2);
  return { parameters: { ...parameters }, degrees, pinX, pinY, x };
}

export type Pose = ReturnType<typeof pose>;

export function createPistonModel(): ContinuousModel<Parameters, Pose, Snapshot> {
  let state = pose(defaults, 0);
  return {
    kind: 'continuous',
    get state() { return state; },
    init(p) { state = pose(p, 0); },
    reset() { state = pose(state.parameters, 0); },
    setParameters(p) {
      const result = validate(p);
      if (result.ok) state = pose(p, state.degrees);
      return result;
    },
    step(dt) {
      if (!(dt > 0)) throw new RangeError('Invalid time step');
      state = pose(state.parameters, state.degrees + dt * state.parameters.rpm * 6);
    },
    snapshot: () => ({ parameters: { ...state.parameters }, degrees: state.degrees }),
    restore(s) { state = pose(s.parameters, s.degrees); },
    dispose() { /* No external resources. */ },
  };
}
