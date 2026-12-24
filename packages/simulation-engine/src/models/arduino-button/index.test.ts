import { expect, it } from 'vitest';
import { createButtonModel, defaults } from './index';

it.each(['hold', 'toggle'] as const)('samples rising edges once in %s', mode => {
  const m = createButtonModel();
  m.init({ ...defaults, mode, edges: '1,3,4' });
  const initial = m.state;
  expect(initial.led).toBe(false);
  m.stepTo(1);
  expect(m.state).toMatchObject({ ms: 50, down: true, led: true, line: 9 });
  const snap = m.snapshot();
  m.stepTo(2);
  expect(m.state.led).toBe(true);
  m.stepTo(3);
  expect(m.state.led).toBe(mode === 'toggle');
  m.stepTo(4);
  expect(m.state.led).toBe(mode === 'hold');
  m.restore(snap);
  expect(m.state.led).toBe(true);
  for (const edges of ['0', '2,2', '3,1', '1.2']) {
    expect(m.setParameters({ ...defaults, edges }).ok).toBe(false);
    expect(m.snapshot()).toEqual(snap);
  }
  m.reset();
  expect(m.state).toEqual(initial);
});
