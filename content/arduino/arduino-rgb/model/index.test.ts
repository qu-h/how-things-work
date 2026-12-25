import { expect, it } from 'vitest';
import { createRgbModel, defaults } from './index';

it('holds all three channels during delay and rewrites at 100 ms', () => {
  const m = createRgbModel();
  const initial = m.state;
  expect(initial).toMatchObject({ duties: [2/3, 0, 1], hex: '#aa00ff', line: 10 });
  m.stepTo(1);
  const snap = m.snapshot();
  expect(m.state.line).toBe(11);
  m.stepTo(2);
  expect(m.state).toEqual({ ...initial, ms: 100 });
  m.stepTo(3);
  expect(m.state.line).toBe(11);
  m.restore(snap);
  expect(m.state.ms).toBe(50);
  m.reset();
  expect(m.state).toEqual(initial);
});

it('keeps channels independent and rejects out-of-range and fractional edits', () => {
  const m = createRgbModel();
  m.init({ r: 0, g: 255, b: 0 });
  expect(m.state.hex).toBe('#00ff00');
  for (const patch of [{ r: -1 }, { g: 256 }, { b: 0.1 }]) {
    expect(m.setParameters({ ...defaults, ...patch }).ok).toBe(false);
    expect(m.state.duties).toEqual([0, 1, 0]);
  }
});
