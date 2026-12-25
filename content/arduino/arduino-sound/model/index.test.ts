import { expect, it } from 'vitest';
import { createModel, defaults } from './index';

it('rejects invalid edits atomically and replays snapshots', () => {
  const m = createModel();
  const initial = m.state;
  m.stepTo(13);
  const snap = m.snapshot();
  const before = m.state;
  for (const edit of [{ note: 79 }, { note: 225 }, { volume: 105 }, { melody: 'bad' }]) {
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
  m.init({ ...defaults, note: 100, melody: 'scale', volume: 0 });
  m.stepTo(1);
  expect(m.state.hz).toBe(262);
  m.stepTo(2);
  expect(m.state.hz).toBe(0);
  m.stepTo(3);
  expect(m.state.hz).toBe(294);
  m.stepTo(24);
  expect(m.state.line).toBe(12);
  m.stepTo(44);
  expect(m.state.position).toBe(1);
  m.stepTo(23);
  expect(m.state.line).toBe(10);
});
