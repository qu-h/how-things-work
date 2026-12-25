import { expect, it } from 'vitest';
import { createModel } from './index';

it('rejects invalid selections and steps atomically and restores snapshots', () => {
  const m = createModel();
  m.stepTo(10);
  const saved = m.snapshot();
  expect(m.setParameters({ ...saved, type: 'invalid' as never }).ok).toBe(false);
  expect(() => m.stepTo(-1)).toThrow();
  expect(m.snapshot()).toEqual(saved);
  m.reset();
  expect(m.state.step).toBe(0);
  m.restore(saved);
  expect(m.state.step).toBe(10);
});

it('conserves current across all six networks', () => {
  const m = createModel();
  expect(m.state.total).toBeCloseTo(3/11);
  m.init({ type: 'open' });
  expect(m.state.total).toBeCloseTo(0);
  m.init({ type: 'short' });
  expect(m.state.currents.bypass!).toBeCloseTo(100 * m.state.currents.a!);
  expect(m.state.total).toBeGreaterThan(2.7);
  m.init({ type: 'series' });
  expect(m.state.currents.a).toBeCloseTo(3/21);
  expect(m.state.currents.b).toBeCloseTo(3/21);
  m.init({ type: 'parallel' });
  expect(m.state.total).toBeCloseTo(0.5);
  m.init({ type: 'mixed' });
  expect(m.state.total).toBeCloseTo(3/16);
  expect(m.state.currents.b).toBeCloseTo(2 * m.state.currents.a!);
});
