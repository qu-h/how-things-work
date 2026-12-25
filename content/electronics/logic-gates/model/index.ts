import type { ParameterResult, StepBasedModel } from '@htw/simulation-engine/core/model';

const gates = {
  and: (a: boolean, b: boolean) => a && b,
  or: (a: boolean, b: boolean) => a || b,
  not: (a: boolean) => !a,
  nand: (a: boolean, b: boolean) => !(a && b),
  nor: (a: boolean, b: boolean) => !(a || b),
  xor: (a: boolean, b: boolean) => a !== b,
};

export type Gate = keyof typeof gates;
export function isGate(value: unknown): value is Gate {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(gates, value);
}

type Parameters = Readonly<{ gate: Gate; a: boolean; b: boolean }>;
type Snapshot = Readonly<{ parameters: Parameters; step: number }>;

function validate(p: Parameters): ParameterResult {
  if (!isGate(p.gate)) return { ok: false, issues: [{ path: ['gate'], message: 'Unknown gate' }] };
  for (const key of ['a', 'b'] as const) {
    if (typeof p[key] !== 'boolean') {
      return { ok: false, issues: [{ path: [key], message: 'Expected a boolean' }] };
    }
  }
  return { ok: true };
}

function solve(p: Parameters, step: number) {
  const unary = p.gate === 'not';
  const evaluate = gates[p.gate];
  const rows = Array.from({ length: unary ? 2 : 4 }, (_, i) => {
    const a = unary ? i === 1 : i >= 2;
    const b = i % 2 === 1;
    return { a, b: unary ? null : b, y: evaluate(a, b) } as const;
  });
  const current = rows.findIndex(row => row.a === p.a && (unary || row.b === p.b));
  return { parameters: { ...p }, step, rows, current, y: evaluate(p.a, p.b) } as const;
}

export function createLogicModel(): StepBasedModel<Parameters, ReturnType<typeof solve>, Snapshot> {
  let state = solve({ gate: 'and', a: false, b: false }, 0);

  function load(p: Parameters, step: number) {
    if (!Number.isSafeInteger(step) || step < 0) throw new RangeError('Invalid step');
    const result = validate(p);
    if (!result.ok) throw new RangeError(result.issues[0]?.message);
    state = solve(p, step);
  }

  return {
    kind: 'step-based',
    get state() { return state; },
    init(p) { load(p, 0); },
    // Combinational gates have no memory or time dependence.
    stepTo(step) { load(state.parameters, step); },
    reset() { load(state.parameters, 0); },
    snapshot() { return { parameters: { ...state.parameters }, step: state.step }; },
    restore({ parameters, step }) { load(parameters, step); },
    setParameters(p) {
      const result = validate(p);
      if (result.ok) state = solve(p, state.step);
      return result;
    },
    dispose() { /* No external resources. */ },
  };
}
