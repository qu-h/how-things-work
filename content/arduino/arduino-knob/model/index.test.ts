import { expect, it } from 'vitest';
import { createKnobModel, defaults } from './index';

it('maps every ADC code to a four-code PWM bucket', () => {
  const m = createKnobModel();
  for (let pot = 0; pot <= 1023; pot++) {
    m.init({ ...defaults, pot });
    expect(m.state.adc).toBe(pot);
    expect(m.state.brightness).toBe(Math.floor(pot / 4) / 255);
  }
});

it('samples at 50 ms, restores serial history and rejects invalid edits', () => {
  const m = createKnobModel();
  const initial = m.state;
  m.stepTo(1);
  const snap = m.snapshot();
  expect(m.state).toMatchObject({ ms: 50, serial: ['620', '620'], pwm: 155 });
  m.stepTo(120);
  expect(m.state.serial).toHaveLength(100);
  m.restore(snap);
  for (const pot of [-1, 1024, 3.5, NaN]) {
    expect(m.setParameters({ ...defaults, pot }).ok).toBe(false);
    expect(m.snapshot()).toEqual(snap);
  }
  m.reset();
  expect(m.state).toEqual(initial);
});
