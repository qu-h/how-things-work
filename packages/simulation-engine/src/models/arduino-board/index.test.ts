import { expect, it } from 'vitest';
import { createBoardModel } from './index';

it('runs setup once, holds L through delay and restarts deterministically', () => {
  const m = createBoardModel();
  const initial = m.state;
  expect(initial).toMatchObject({ line: 2, led: false, ms: 0 });
  m.stepTo(1);
  expect(m.state).toMatchObject({ line: 6, led: true });
  const saved = m.snapshot();
  m.stepTo(20);
  expect(m.state).toMatchObject({ line: 7, led: true });
  m.stepTo(21);
  expect(m.state).toMatchObject({ line: 6, led: true });
  m.restore(saved);
  expect(m.state.ms).toBe(50);
  m.reset();
  expect(m.state).toEqual(initial);
  expect(() => m.stepTo(-1)).toThrow();
});
