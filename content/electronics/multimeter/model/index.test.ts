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
  expect(m.setParameters({ ...saved.params, test: 'invalid' as never } as typeof saved.params).ok).toBe(false);
  expect(m.snapshot()).toEqual(saved);
});

it('measures series drops and current with the correct socket', () => {
  const m = createModel();
  const supply = m.state.value;
  m.init({ test: 'vres' });
  const drop = m.state.value;
  expect(drop).toBeCloseTo(2);
  m.setParameters({ test: 'vbulb' });
  expect(drop + m.state.value).toBeCloseTo(supply);
  m.setParameters({ test: 'current' });
  expect(m.state.socket).toBe('10A');
  expect(m.state.value).toBeCloseTo(0.1);
});

it('accounts for test leads only on isolated measurements', () => {
  const m = createModel();
  m.init({ test: 'resistance' });
  expect(m.state.value).toBeCloseTo(20.2);
  m.setParameters({ test: 'continuity' });
  expect(m.state.isolated).toBe(true);
  expect(m.state.value).toBeCloseTo(0.21);
});
