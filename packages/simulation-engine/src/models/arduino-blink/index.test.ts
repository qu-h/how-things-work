import { expect, it } from 'vitest';
import { blinkDefaults, createBlinkModel } from './index';

it('switches at exact boundaries, rewinds and resets', () => {
  const m = createBlinkModel();
  const initial = m.state;
  expect(initial.mA).toBeCloseTo(13.636);
  m.stepTo(9);
  expect(m.state.line).toBe(9);
  m.stepTo(10);
  expect(m.state).toMatchObject({ ms: 500, mA: 0, led: false, line: 10 });
  const saved = m.snapshot();
  m.stepTo(20);
  expect(m.state).toMatchObject({ led: true, line: 8 });
  m.stepTo(19);
  expect(m.state.line).toBe(11);
  m.restore(saved);
  expect(m.state.ms).toBe(500);
  m.reset();
  expect(m.state).toEqual(initial);
});

it('handles asymmetric extremes, colour, current and invalid edits atomically', () => {
  const m = createBlinkModel();
  m.init({ ...blinkDefaults, on: 50, off: 2000, ohms: '10000', color: 'blue' });
  expect(m.state.mA).toBeCloseTo(0.18);
  m.stepTo(1);
  expect(m.state.brightness).toBe(0);
  m.stepTo(41);
  expect(m.state.led).toBe(true);
  const before = m.state;
  for (const edit of [{ on: 0 }, { off: 55 }, { off: 2050 }, { ohms: '0' }]) {
    expect(m.setParameters({ ...blinkDefaults, ...edit }).ok).toBe(false);
    expect(m.state).toEqual(before);
  }
  m.setParameters({ ...blinkDefaults, ohms: '1000' });
  expect(m.state.mA).toBe(3);
  expect(m.state.ms).toBe(2050);
});
