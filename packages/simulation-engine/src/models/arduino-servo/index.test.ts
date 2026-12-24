import { expect, it } from 'vitest';
import { createServoModel, defaults } from './index';

it('samples both inclusive passes and restores the reversal', () => {
  const m = createServoModel();
  m.init({ from: 0, to: 5, wait: 10 });
  expect(m.state).toMatchObject({ pulse: 544, period: 120, angle: 0 });
  m.stepTo(1);
  expect(m.state).toMatchObject({ angle: 5, line: 8 });
  const snap = m.snapshot();
  m.stepTo(2);
  expect(m.state).toMatchObject({ angle: 1, line: 12 });
  m.stepTo(6);
  expect(m.state).toMatchObject({ angle: 5, line: 12 });
  m.restore(snap);
  expect(m.state.ms).toBe(50);
  m.reset();
  expect(m.state.angle).toBe(0);
});

it('sorts bounds, holds equal angles and rejects invalid edits', () => {
  const m = createServoModel();
  m.init({ ...defaults, wait: 5 });
  m.stepTo(18);
  expect(m.state.pulse).toBe(2400);
  m.setParameters({ from: 175, to: 5, wait: 2 });
  expect(m.state.low).toBe(5);
  m.setParameters({ from: 90, to: 90, wait: 40 });
  for (const edit of [{ wait: 41 }, { from: -5 }, { to: 7 }]) {
    expect(m.setParameters({ ...defaults, ...edit }).ok).toBe(false);
    expect(m.state.angle).toBe(90);
  }
});
