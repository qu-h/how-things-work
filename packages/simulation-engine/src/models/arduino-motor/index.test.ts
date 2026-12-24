import { expect, it } from 'vitest';
import { createModel, defaults } from './index';

it('rejects invalid edits atomically and replays snapshots', () => {
  const m = createModel();
  const initial = m.state;
  m.stepTo(13);
  const snap = m.snapshot();
  const before = m.state;
  for (const edit of [{ step: 0 }, { step: 26 }, { top: 256 }, { top: 51 }]) {
    expect(m.setParameters({ ...defaults, ...edit }).ok).toBe(false);
    expect(m.state).toEqual(before);
  }
  m.reset();
  expect(m.state).toEqual(initial);
  m.restore(snap);
  expect(m.state).toEqual(before);
});

it('samples transitions and limits', () => {
  const m = createModel();
  m.init({ top: 55, step: 5 });
  m.stepTo(4);
  expect(m.state.pwm).toBe(25);
  m.stepTo(9);
  expect(m.state.phase).toBe('ramp');
  m.stepTo(10);
  expect(m.state.phase).toBe('hold');
  m.stepTo(40);
  expect(m.state.duty).toBe(0);
  m.init({ top: 255, step: 25 });
  m.stepTo(9);
  expect(m.state.pwm).toBe(250);
  expect(m.state.duty).toBeCloseTo(250 / 255);
  m.init({ top: 95, step: 5 });
  m.stepTo(46);
  expect(m.state.line).toBe(13);
  m.stepTo(76);
  expect(m.state.line).toBe(9);
});
