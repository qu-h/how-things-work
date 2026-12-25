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
  expect(m.setParameters({ ...saved.params, wiring: 'unknown' as never } as typeof saved.params).ok).toBe(false);
  expect(m.snapshot()).toEqual(saved);
});

it('distinguishes an open circuit from a bypass', () => {
  const m = createModel();
  expect(m.state.current).toBe(0);
  m.init({ wiring: 'loop', view: 'inside' });
  expect(m.state.lit).toBe(true);
  expect(m.state.current).toBeCloseTo(0.0055, 4);
  m.setParameters({ wiring: 'mistake', view: 'top' });
  expect(m.state.current).toBeCloseTo(3 / 220, 7);
  expect(m.state.lit).toBe(false);
  expect(m.state.returnColumn).toBe(12);
});
