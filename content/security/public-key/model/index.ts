import type { StepBasedModel } from '@htw/simulation-engine/core/model';

interface Parameters {
  readonly signing: boolean;
  readonly wrongKey: boolean;
}

interface Snapshot extends Parameters {
  readonly step: number;
}

export const lastStep = 3;

function valid(p: Parameters) {
  return typeof p.signing === 'boolean' && typeof p.wrongKey === 'boolean';
}

// Symbolic roles only. No keys, bytes or cryptographic operations.
function describe({ signing, wrongKey, step }: Snapshot) {
  const owner = signing ? 'An' : 'Binh';
  const selected = wrongKey ? 'Chi' : owner;
  return {
    signing, wrongKey, step, owner, selected,
    senderKey: signing ? 'private' : 'public',
    receiverKey: signing ? 'public' : 'private',
    observer: step < 2 ? 'waiting' : signing ? 'signedText' : 'ciphertext',
    result: step < lastStep ? 'pending' : wrongKey ? 'mismatch' : signing ? 'verified' : 'decrypted',
  } as const;
}

type Model = StepBasedModel<Parameters, ReturnType<typeof describe>, Snapshot>;

export function createPublicKeyModel(): Model {
  let current: Snapshot = { signing: false, wrongKey: false, step: 0 };
  function restore(s: Snapshot) {
    if (!valid(s) || !Number.isInteger(s.step) || s.step < 0 || s.step > lastStep) {
      throw new RangeError('Invalid public-key snapshot');
    }
    current = { signing: s.signing, wrongKey: s.wrongKey, step: s.step };
  }
  return {
    kind: 'step-based',
    get state() { return describe(current); },
    init(p) { restore({ ...p, step: 0 }); },
    reset() { restore({ ...current, step: 0 }); },
    setParameters(p) {
      if (!valid(p)) {
        const field = typeof p.signing === 'boolean' ? 'wrongKey' : 'signing';
        return { ok: false, issues: [{ path: [field], message: 'Expected a boolean' }] };
      }
      restore({ ...p, step: current.step });
      return { ok: true };
    },
    stepTo(step) { restore({ ...current, step }); },
    snapshot() { return { ...current }; },
    restore,
    dispose() {},
  };
}
