import { expect, it } from 'vitest';
import { createPublicKeyModel } from './index';

it.each([
  [false, false, 'Binh', 'ciphertext', 'decrypted'],
  [false, true, 'Chi', 'ciphertext', 'mismatch'],
  [true, false, 'An', 'signedText', 'verified'],
  [true, true, 'Chi', 'signedText', 'mismatch'],
] as const)('signing=%s wrongKey=%s', (signing, wrongKey, selected, observer, result) => {
  const model = createPublicKeyModel();
  model.init({ signing, wrongKey });
  const initial = model.state;
  expect([initial.owner, initial.senderKey, initial.receiverKey]).toEqual(
    signing ? ['An', 'private', 'public'] : ['Binh', 'public', 'private'],
  );
  model.stepTo(1);
  expect(model.state.observer).toBe('waiting');
  model.stepTo(2);
  expect(model.state).toMatchObject({ observer, result: 'pending' });
  const saved = model.snapshot();
  model.stepTo(3);
  expect(model.state).toMatchObject({ selected, observer, result });
  model.restore(saved);
  expect(model.snapshot()).toEqual(saved);
  model.reset();
  expect(model.state).toEqual(initial);
  expect(initial.step).toBe(0);
});

it('keeps position on edits and rejects invalid input atomically', () => {
  const model = createPublicKeyModel();
  model.stepTo(3);
  expect(model.setParameters({ signing: true, wrongKey: false }).ok).toBe(true);
  expect(model.state.result).toBe('verified');
  const before = model.snapshot();
  for (const step of [-1, 0.5, 4, NaN, Infinity]) {
    expect(() => model.stepTo(step)).toThrow(RangeError);
  }
  // @ts-expect-error malformed shell value
  expect(model.setParameters({ signing: 'false', wrongKey: true }).ok).toBe(false);
  expect(model.snapshot()).toEqual(before);
  model.reset();
  expect(model.snapshot()).toEqual({ signing: true, wrongKey: false, step: 0 });
});
