import { expect, it } from 'vitest';
import { createModel } from './index';

it('rejects invalid selections and steps atomically and restores snapshots', () => {
  const m = createModel();
  m.stepTo(10);
  const saved = m.snapshot();
  expect(m.setParameters({ ...saved, cells: 'invalid' as never }).ok).toBe(false);
  expect(() => m.stepTo(-1)).toThrow();
  expect(m.snapshot()).toEqual(saved);
  m.reset();
  expect(m.state.step).toBe(0);
  m.restore(saved);
  expect(m.state.step).toBe(10);
});

it.each([
  ['one', 1.5, 0.15, 10], ['series', 3, 0.3, 5], ['parallel', 1.5, 0.075, 20],
] as const)('tracks charge and cutoff for %s', (cells, volts, share, life) => {
  const m = createModel();
  m.init({ cells });
  expect(m.state.volts).toBe(volts);
  expect(m.state.perCell).toBeCloseTo(share);
  m.stepTo(life * 5);
  expect(m.state.remaining).toBeCloseTo(0.5);
  m.stepTo(life * 10);
  expect(m.state.current).toBe(0);
  m.stepTo(201);
  expect(m.state.remaining).toBe(0);
  m.reset();
  expect(m.state.current).toBeCloseTo(volts / 10);
});
