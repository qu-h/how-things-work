import { expect, it } from 'vitest';
import { createModel } from './index';

it('preserves settings on reset and rejects invalid input atomically', () => {
  const m = createModel();
  m.stepTo(2);
  const saved = m.snapshot();
  expect(saved.step).toBe(2);
  m.reset();
  expect(m.state.step).toBe(0);
  m.restore(saved);
  expect(() => m.stepTo(-1)).toThrow(RangeError);
  expect(m.setParameters({ ...saved.params, r2: 0 } as typeof saved.params).ok).toBe(false);
  expect(m.snapshot()).toEqual(saved);
});

it('balances both loops and the junction at the limits', () => {
  const m = createModel();
  for (const r1 of [100, 1000]) for (const r2 of [220, 1000]) for (const r3 of [220, 1000]) {
    m.init({ ...m.state.params, r1, r2, r3 });
    const { i1, i2, i3, v1, v2, v3 } = m.state;
    expect(i1).toBeCloseTo(i2 + i3, 10);
    expect(i1).toBeCloseTo(3 / (r1 + r2 * r3 / (r2 + r3)), 10);
    expect(v1 + v2).toBeCloseTo(3);
    expect(v1 + v3).toBeCloseTo(3);
  }
  m.setParameters({ ...m.state.params, on: false });
  expect(m.state.i1).toBe(0);
});
