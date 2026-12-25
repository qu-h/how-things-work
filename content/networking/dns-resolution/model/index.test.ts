import { expect, it } from 'vitest';
import { createDnsModel } from './index';

it('follows referrals and stores the address only on the authoritative reply', () => {
  const m = createDnsModel();
  expect(m.state.messages.map(x => x.to)).toEqual([
    'recursive', 'root', 'recursive', 'tld', 'recursive', 'authority', 'recursive', 'stub',
  ]);
  m.stepTo(5);
  expect(m.state.remaining).toBe(0);
  m.stepTo(6);
  expect(m.state.remaining).toBe(5);
  const saved = m.snapshot();
  m.stepTo(12);
  expect(m.state.remaining).toBe(0);
  m.restore(saved);
  expect(m.state.step).toBe(6);
  expect(m.state.remaining).toBe(5);
});

it('never renews hits and refetches at expiry', () => {
  const m = createDnsModel();
  for (let age = 0; age <= 10; age++) {
    m.init({ warm: true, age });
    expect(m.state.messages).toHaveLength(age < 5 ? 2 : 8);
    expect(m.state.remaining).toBe(Math.max(0, 5 - age));
    const reply = age < 5 ? 1 : 7;
    const duration = age < 5 ? 5 - age : 5;
    for (let t = 0; t <= duration; t++) {
      m.stepTo(reply + t);
      expect(m.state.remaining).toBe(duration - t);
    }
    m.reset();
    expect(m.snapshot()).toEqual({ warm: true, age, step: 0 });
  }
});

it('rejects invalid edits and seeks atomically', () => {
  const m = createDnsModel();
  expect(m.setParameters({ warm: true, age: 4 }).ok).toBe(true);
  m.stepTo(1);
  const before = m.snapshot();
  for (const age of [-1, 11, 1.5, NaN]) {
    expect(m.setParameters({ warm: true, age }).ok).toBe(false);
  }
  for (const step of [-1, 0.5, 3]) expect(() => m.stepTo(step)).toThrow(RangeError);
  expect(m.snapshot()).toEqual(before);
});
