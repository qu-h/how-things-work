import { expect, it } from 'vitest';
import { createModel, defaults, sketchCode } from './index';

it('matches the divider curve and serial estimate', () => {
  const m = createModel();
  expect(m.state.serial).toEqual([]);
  for (const [weight, raw] of [['50', 460], ['100', 640], ['200', 760], ['500', 870]] as const) {
    m.setParameters({ ...defaults, weight });
    expect(m.state.raw).toBe(raw);
  }
  m.setParameters({ ...defaults, weight: '100' });
  expect(m.state.serial).toEqual(['640  5984 ohms']);
  expect(m.state.angle).toBe(112);
  expect(m.setParameters({ ...defaults, hold: 10 }).ok).toBe(false);
  expect(m.state.raw).toBe(640);
});
it('holds through equality, rings once, rearms and restores', () => {
  const m = createModel();
  m.setParameters({ ...defaults, press: '0,1800,' });
  expect(sketchCode(m.state).split('\n')[m.state.line - 1]).toContain('tone');
  m.stepTo(7);
  expect(m.state.ringing).toBe(true);
  m.stepTo(8);
  expect(m.state.ringing).toBe(false);
  m.stepTo(33);
  expect(m.state).toMatchObject({ best: 975, raw: 0, bestAt: 180, rings: 1 });
  const snap = m.snapshot();
  m.stepTo(34);
  expect(m.state.best).toBe(0);
  m.stepTo(36);
  expect(m.state.rings).toBe(2);
  m.restore(snap);
  expect(m.state.best).toBe(975);
  m.reset();
  expect(m.state.ms).toBe(0);
});
it('uses strict thresholds and bounded serial history', () => {
  const m = createModel();
  m.setParameters({ ...defaults, weight: '100', bell: 640 });
  m.stepTo(50);
  expect(m.state.rings).toBe(0);
  expect(m.state.serial).toHaveLength(100);
  m.setParameters({ ...defaults, weight: '500', ohms: '100000', hold: 0 });
  expect(m.state.rings).toBe(1);
  expect(m.state.angle).toBeLessThanOrEqual(180);
});
