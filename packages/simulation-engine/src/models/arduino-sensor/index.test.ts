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
  expect(code(defaults).split('\n')[m.state.line - 1]).toContain('println');
  const saved = m.snapshot();
  const frame = m.state;
  m.stepTo(3);
  expect(m.state.serial).toEqual(frame.serial);
  m.stepTo(800);
  expect(m.state.serial).toHaveLength(100);
  m.restore(saved);
  expect(m.state).toEqual(frame);
  expect(m.setParameters({ ...defaults, interval: 55 }).ok).toBe(false);
  expect(m.state).toEqual(frame);
  m.reset();
  expect(m.state).toEqual(start);
});

it('distinguishes round-trip time, sampling, lost echoes and turnarounds', () => {
  const m = createModel();
  expect(m.state).toMatchObject({ cm: 30, echoUs: 1740 });
  m.stepTo(1);
  expect(m.state).toMatchObject({ cm: 30, distance: 30.5 });
  m.stepTo(2);
  expect(m.state.cm).toBe(31);
  m.stepTo(40);
  expect(m.state.distance).toBe(50);
  m.stepTo(130);
  expect(m.state.distance).toBe(5);
  m.setParameters({ ...defaults, sweep: false, obstacle: 'ball', gap: 41 });
  expect(m.state.echoUs).toBe(0);
  m.setParameters({ ...defaults, sweep: false, obstacle: 'ball', gap: 40, interval: 1000 });
  expect(m.state).toMatchObject({ cm: 40, echoUs: 2320 });
  expect(m.state.serial).toHaveLength(7);
});
