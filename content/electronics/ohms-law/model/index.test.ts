import { describe, expect, it } from 'vitest';
import { createOhmModel } from './index';

const initial = { voltage: 5, resistance: 100, closed: true };

describe('ideal DC loop', () => {
  it('starts at 50 mA and 0.25 W', () => {
    expect(createOhmModel().state).toMatchObject({ current: 0.05, power: 0.25 });
  });

  it('obeys the voltage drop and power identities throughout the slider range', () => {
    const model = createOhmModel();
    for (let voltage = 0; voltage <= 24; voltage++) {
      for (let resistance = 10; resistance <= 1000; resistance += 10) {
        model.init({ voltage, resistance, closed: true });
        const { current, power } = model.state;
        expect(current * resistance).toBeCloseTo(voltage, 10);
        expect(power).toBeCloseTo(current ** 2 * resistance, 10);
      }
    }
  });

  it('breaks the loop even at maximum source voltage', () => {
    const model = createOhmModel();
    model.init({ voltage: 24, resistance: 10, closed: false });
    expect(model.state).toMatchObject({ current: 0, power: 0 });
  });

  it.each([
    { resistance: 0 }, { resistance: -10 }, { resistance: NaN }, { resistance: 1010 },
    { resistance: 15 }, { voltage: -1 }, { voltage: Infinity }, { voltage: 1.5 },
  ])('rejects %o atomically', (patch) => {
    const model = createOhmModel();
    const before = model.state;
    expect(model.setParameters({ ...initial, closed: false, ...patch }).ok).toBe(false);
    expect(model.state).toBe(before);
    expect(() => model.init({ ...initial, ...patch })).toThrow(RangeError);
  });

  it('preserves readings across observations, resets and restores independently', () => {
    const model = createOhmModel();
    model.stepTo(3);
    const saved = model.snapshot();
    expect(saved).toMatchObject({ step: 3, current: 0.05 });
    model.setParameters({ ...initial, resistance: 200 });
    model.reset();
    expect(model.state).toMatchObject({ step: 0, current: 0.025, resistance: 200 });
    model.restore(saved);
    expect(model.state).toEqual(saved);
    expect(model.state).not.toBe(saved);
    expect(() => model.stepTo(-1)).toThrow(RangeError);
  });
});
