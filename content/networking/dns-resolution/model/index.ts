import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters {
  warm: boolean;
  age: number;
}
interface Snapshot extends Parameters {
  step: number;
}

const ttl = 5;
const request = ['stub', 'recursive', 'A www.example.com?'] as const;
const lookup = [
  ['recursive', 'root', 'A www.example.com?'],
  ['root', 'recursive', 'NS com.'],
  ['recursive', 'tld', 'A www.example.com?'],
  ['tld', 'recursive', 'NS example.com.'],
  ['recursive', 'authority', 'A www.example.com?'],
  ['authority', 'recursive', '192.0.2.7 · TTL 5 s'],
] as const;

function route(p: Parameters) {
  const initial = p.warm ? Math.max(0, ttl - p.age) : 0;
  const hit = initial > 0;
  const available = hit ? initial : ttl;
  const answer = ['recursive', 'stub', '192.0.2.7 · TTL ' + available + ' s'] as const;
  const messages = [request, ...(hit ? [] : lookup), answer].map(([from, to, label], step) =>
    ({ from, to, label, step }));
  const reply = messages.length - 1;
  return { hit, messages, reply, available, lastStep: reply + available };
}

export function lastDnsStep(p: Parameters) {
  return route(p).lastStep;
}

function describe(s: Snapshot) {
  const path = route(s);
  // Exchanges are instantaneous. Only steps after delivery advance the cache clock.
  const elapsed = Math.max(0, s.step - path.reply);
  const stored = path.hit || s.step >= path.reply - 1;
  return { ...s, ...path, elapsed, remaining: stored ? path.available - elapsed : 0 };
}

function invalid(p: Parameters) {
  if (typeof p.warm !== 'boolean') return 'warm';
  if (!Number.isInteger(p.age) || p.age < 0 || p.age > 10) return 'age';
}

export function createDnsModel(): StepBasedModel<Parameters, ReturnType<typeof describe>, Snapshot> {
  let current: Snapshot = { warm: false, age: 0, step: 0 };
  function restore(s: Snapshot) {
    if (invalid(s) || !Number.isInteger(s.step) || s.step < 0 || s.step > lastDnsStep(s)) {
      throw new RangeError('Invalid DNS snapshot');
    }
    current = { warm: s.warm, age: s.age, step: s.step };
  }
  return {
    kind: 'step-based',
    get state() { return describe(current); },
    init(p) { restore({ ...p, step: 0 }); },
    setParameters(p) {
      const field = invalid(p);
      if (field) return { ok: false, issues: [{ path: [field], message: 'Invalid cache setting' }] };
      restore({ ...p, step: Math.min(current.step, lastDnsStep(p)) });
      return { ok: true };
    },
    stepTo(step) { restore({ ...current, step }); },
    reset() { restore({ ...current, step: 0 }); },
    snapshot() { return { ...current }; },
    restore,
    dispose() {},
  };
}
