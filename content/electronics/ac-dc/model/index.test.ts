import { expect, it } from 'vitest';
import { createModel } from './index';

it('rejects invalid selections and steps atomically and restores snapshots', () => {
  const m = createModel();
  m.stepTo(10);
  const saved = m.snapshot();
  expect(m.setParameters({ ...saved, freq: 'invalid' as never }).ok).toBe(false);
  expect(() => m.stepTo(-1)).toThrow();
  expect(m.snapshot()).toEqual(saved);
  m.reset();
  expect(m.state.step).toBe(0);
  m.restore(saved);
  expect(m.state.step).toBe(10);
});

it('resolves both polarities, zero crossings and DC', () => {
  const m = createModel();
  expect(m.state.lit).toBe('off');
  for (let i = 0; i <= 40; i++) {
    m.stepTo(i);
    expect(m.state.volts).toBeCloseTo(3 * Math.sin(Math.PI * i / 20));
    expect(m.state.current * m.state.volts).toBeGreaterThanOrEqual(-1e-10);
  }
  expect(m.state.seconds).toBe(2);
  m.init({ mode: 'ac', freq: 'fifty' });
  m.stepTo(10);
  expect(m.state.seconds).toBeCloseTo(0.005, 6);
  expect(m.state.lit).toBe('red');
  m.stepTo(30);
  expect(m.state.lit).toBe('green');
  m.setParameters({ mode: 'dc', freq: 'one' });
  expect(m.state.lit).toBe('red');
  expect(m.state.volts).toBe(3);
});
