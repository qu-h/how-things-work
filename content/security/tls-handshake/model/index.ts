import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters {
  readonly protection: boolean;
  readonly compare: boolean;
}
interface Snapshot extends Parameters {
  readonly step: number;
}

// RFC 8446 §2, full server authentication, no retry or early data.
const names = [
  'ClientHello + key_share', 'ServerHello + key_share', 'EncryptedExtensions',
  'Certificate', 'CertificateVerify', 'Finished', 'Finished', 'Application Data',
] as const;
export const lastStep = names.length - 1;

function describe(s: Snapshot) {
  const messages = names.map((label, step) => {
    const client = step === 0 || step >= 6;
    const phase = step < 2 ? 'clear' : step === lastStep ? 'application' : 'handshake';
    return {
      step, label, from: client ? 'client' : 'server', to: client ? 'server' : 'client',
      protection: s.protection ? phase : null,
    } as const;
  });
  return {
    ...s, messages,
    // Client wait before sending its first request, excluding transport setup.
    roundTrips: s.compare ? { tls13: 1, tls12: 2 } : null,
  };
}

type Model = StepBasedModel<Parameters, ReturnType<typeof describe>, Snapshot>;

export function createTlsModel(): Model {
  let current: Snapshot = { step: 0, protection: true, compare: false };
  const invalid = (p: Parameters) =>
    (['protection', 'compare'] as const).find(key => typeof p[key] !== 'boolean');
  function restore(s: Snapshot) {
    if (invalid(s) || !Number.isInteger(s.step) || s.step < 0 || s.step > lastStep) {
      throw new RangeError('Invalid TLS timeline snapshot');
    }
    current = { step: s.step, protection: s.protection, compare: s.compare };
  }
  return {
    kind: 'step-based',
    get state() { return describe(current); },
    init(p) { restore({ ...p, step: 0 }); },
    setParameters(p) {
      const field = invalid(p);
      if (field) return { ok: false, issues: [{ path: [field], message: 'Expected a boolean' }] };
      restore({ ...p, step: current.step });
      return { ok: true };
    },
    stepTo(step) { restore({ ...current, step }); },
    reset() { restore({ ...current, step: 0 }); },
    snapshot() { return { ...current }; },
    restore,
    dispose() {},
  };
}
