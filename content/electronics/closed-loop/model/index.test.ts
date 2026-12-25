import { expect, it } from 'vitest';
import { createLoopModel, LAMP_RESISTANCE } from './index';

it('lights the lamp only when the loop has no gap', () => {
  const model = createLoopModel();
  expect(model.state).toMatchObject({ gaps: ['switch'], current: 0, gapVoltage: 6 });
  model.setParameters({ voltage: 6, closed: true, cut: 'none' });
  expect(model.state).toMatchObject({ gaps: [], current: 0.2, gapVoltage: 0 });
  expect(model.state.power).toBeCloseTo(1.2, 10);
});

it('stops all current wherever the break is and balances the loop voltage', () => {
  const model = createLoopModel();
  for (const voltage of [1, 6, 9]) for (const closed of [true, false])
    for (const cut of ['none', 'supply', 'return'] as const) {
      model.init({ voltage, closed, cut });
      const { gaps, current, power, brightness, gapVoltage } = model.state;
      expect(gaps).toHaveLength(Number(!closed) + Number(cut !== 'none'));
      expect(current > 0).toBe(gaps.length === 0);
      if (gaps.length) expect([power, brightness]).toEqual([0, 0]);
      else expect(brightness).toBeCloseTo((voltage / 9) ** 2, 10);
      // Two floating gaps have no unique split, so the model must not invent one.
      if (gaps.length > 1) expect(gapVoltage).toBeNull();
      else expect(gapVoltage! + current * LAMP_RESISTANCE).toBeCloseTo(voltage, 10);
    }
});

it('rejects invalid changes atomically and restores snapshots', () => {
  const model = createLoopModel();
  const before = model.state;
  for (const invalid of [{ voltage: 0 }, { voltage: 10 }, { voltage: 1.5 }, { voltage: NaN },
    { closed: 1 }, { cut: 'lamp' }]) {
    expect(model.setParameters({ ...before, ...invalid } as typeof before).ok).toBe(false);
    expect(model.state).toBe(before);
  }
  expect(() => model.stepTo(-1)).toThrow();
  model.stepTo(2);
  const snapshot = model.snapshot();
  model.setParameters({ voltage: 9, closed: true, cut: 'return' });
  model.reset();
  expect(model.state).toMatchObject({ step: 0, voltage: 9, cut: 'return' });
  model.restore(snapshot);
  expect(model.state).toEqual({ ...before, step: 2 });
  model.dispose();
});
