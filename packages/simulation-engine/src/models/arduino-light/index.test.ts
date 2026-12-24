import { expect, it } from 'vitest';
import { code, createModel, defaults } from './index';

it('samples on schedule, holds between reads and restores deterministic frames', () => {
  const m = createModel();
  const start = m.state;
  m.stepTo(1);
  expect(m.state.serial).toHaveLength(1);
  expect(code(defaults).split('\n')[m.state.line - 1]).toContain('delay(');
  m.stepTo(2);
  expect(m.state.serial).toHaveLength(2);
  expect(code(defaults).split('\n')[m.state.line - 1]).toContain('digitalWrite');
  const saved = m.snapshot();
  const frame = m.state;
  m.stepTo(3);
  expect(m.state.serial).toEqual(frame.serial);
  m.stepTo(800);
  expect(m.state.serial).toHaveLength(100);
  m.restore(saved);
  expect(m.state).toEqual(frame);
  expect(m.setParameters({ ...defaults, dist: 51 }).ok).toBe(false);
  expect(m.state).toEqual(frame);
  m.reset();
  expect(m.state).toEqual(start);
});

it('raises A0 with light and uses a strict threshold', () => {
  const m = createModel();
  m.setParameters({ ...defaults, dist: 5 });
  expect(m.state.raw).toBe(930);
  expect(m.state.volts).toBeCloseTo(50 / 11);
  m.setParameters({ ...defaults, dist: 5, threshold: 930 });
  expect(m.state.lit).toBe(false);
  m.setParameters({ ...defaults, dist: 50 });
  expect(m.state).toMatchObject({ raw: 93, lit: true });
  m.setParameters({ ...defaults, lamp: false });
  expect(m.state).toMatchObject({ raw: 10, resistance: 1000, lit: true });
});
