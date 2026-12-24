import { expect, it } from 'vitest';
import { code, createModel, defaults } from './index';

it('samples on schedule, holds between reads and restores deterministic frames', () => {
  const m = createModel();
  const start = m.state;
  m.stepTo(3);
  expect(m.state.serial).toHaveLength(1);
  expect(code(defaults).split('\n')[m.state.line - 1]).toContain('delay(');
  m.stepTo(4);
  expect(m.state.serial).toHaveLength(2);
  expect(code(defaults).split('\n')[m.state.line - 1]).toContain('analogWrite');
  const saved = m.snapshot();
  const frame = m.state;
  m.stepTo(5);
  expect(m.state.serial).toEqual(frame.serial);
  m.stepTo(800);
  expect(m.state.serial).toHaveLength(100);
  m.restore(saved);
  expect(m.state).toEqual(frame);
  expect(m.setParameters({ ...defaults, threshold: 23 }).ok).toBe(false);
  expect(m.state).toEqual(frame);
  m.reset();
  expect(m.state).toEqual(start);
});

it('quantizes TMP36 voltage and regulates heat with bounded PWM', () => {
  const m = createModel();
  expect(m.state).toMatchObject({ volts: 0.75, raw: 153, pwm: 0 });
  expect(m.state.measured).toBeCloseTo(24.78);
  m.setParameters({ ...defaults, dryer: false });
  m.stepTo(200);
  expect(m.state.temperature).toBe(25);
  m.reset();
  m.setParameters({ ...defaults, threshold: 24, fan: 'ramp' });
  expect(m.state.pwm).toBe(24);
  m.setParameters({ ...defaults, threshold: 24 });
  expect(m.state.pwm).toBe(255);
  m.setParameters({ ...defaults, dist: 5, threshold: 24, fan: 'ramp' });
  m.stepTo(400);
  expect(m.state.pwm).toBe(255);
  expect(m.state.temperature).toBeLessThan(34);
  m.setParameters({ ...defaults, dist: 40, threshold: 45 });
  expect(m.state.pwm).toBe(0);
  expect(m.state.temperature).toBeLessThan(34);
});
