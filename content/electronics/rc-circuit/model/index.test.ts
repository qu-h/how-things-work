import { expect, it } from 'vitest';
import { Timeline } from '@htw/simulation-engine/core/timeline';
import { createRcModel, defaults, dt } from './index';

it('matches the analytic solution and complementary voltages across the slider range', () => {
  for (const resistance of [1, 5, 10]) for (const capacitance of [100, 200, 500]) {
    const p = { ...defaults, resistance, capacitance };
    const charge = createRcModel();
    const discharge = createRcModel();
    charge.init(p);
    discharge.init({ ...p, discharge: true });
    const tau = resistance * 1000 * capacitance * 1e-6;
    expect(charge.state.voltage).toBe(0);
    expect(discharge.state.voltage).toBe(5);
    for (let i = 1; i <= 50; i++) {
      const before = charge.state.voltage;
      charge.step(tau / 10);
      discharge.step(tau / 10);
      expect(charge.state.voltage).toBeGreaterThan(before);
      expect(charge.state.voltage).toBeLessThan(5);
      expect(discharge.state.voltage).toBeCloseTo(5 * Math.exp(-i / 10), 11);
      expect(charge.state.voltage + discharge.state.voltage).toBeCloseTo(5, 11);
    }
  }
});

it('ticks, pauses, seeks and resets a fixed-step trial', () => {
  const t = new Timeline(createRcModel(), { dt, lastStep: 500 });
  t.play();
  for (let i = 0; i < 10; i++) t.tick(0.1);
  t.pause();
  t.tick(1);
  expect(t.position).toBe(100);
  expect(t.state.voltage * 20).toBeCloseTo(63.2, 1);
  t.stepBack();
  expect(t.state.seconds).toBeCloseTo(0.99);
  t.stepForward();
  expect(t.state.voltage).toBeCloseTo(3.1606, 4);
  t.reset();
  expect(t.state.seconds).toBe(0);
  t.dispose();
});

it('rejects invalid changes atomically and restores independent snapshots', () => {
  const m = createRcModel();
  m.step(1);
  const saved = m.snapshot();
  for (const patch of [{ resistance: 0 }, { resistance: 11 }, { resistance: NaN },
    { capacitance: 150 }, { capacitance: 0 }, { capacitance: 600 }, { resistance: 1.5 }]) {
    expect(m.setParameters({ ...defaults, ...patch }).ok).toBe(false);
  }
  for (const t of [0, -1, Infinity, NaN]) expect(() => m.step(t)).toThrow();
  expect(m.snapshot()).toEqual(saved);
  m.setParameters({ ...defaults, discharge: true });
  expect(m.state.voltage).toBe(5);
  m.step(1);
  expect(m.state.voltage * 20).toBeCloseTo(36.8, 1);
  m.reset();
  expect(m.state.voltage).toBe(5);
  m.restore(saved);
  saved.seconds = 0;
  expect(m.state.seconds).toBe(1);
  expect(m.state.parameters.discharge).toBe(false);
});
