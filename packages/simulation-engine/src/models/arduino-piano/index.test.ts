import { expect, it } from 'vitest';
import { createModel, defaults } from './index';

it('rejects invalid edits atomically and replays snapshots', () => {
  const m = createModel();
  const initial = m.state;
  m.stepTo(13);
  const snap = m.snapshot();
  const before = m.state;
  for (const edit of [{ key: 8 }, { octave: 'bad' }, { tune: 'bad' }, { names: 'bad' }]) {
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
  m.init({ ...defaults, tune: 'scale', octave: 'high', names: 'letters' });
  m.stepTo(5);
  expect(m.state.serial).toEqual(['C']);
  m.stepTo(6);
  expect(m.state).toMatchObject({ hz: 0, line: 19 });
  m.stepTo(8);
  expect(m.state.hz).toBe(587);
  expect(m.state.serial).toEqual(['C','D']);
  m.stepTo(56);
  expect(m.state.hz).toBe(1047);
  m.stepTo(64);
  expect(m.state.hz).toBe(988);
});
