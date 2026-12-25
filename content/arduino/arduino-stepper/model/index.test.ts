import { expect, it } from 'vitest';
import { createStepperModel, defaults } from './index';

it('waits for D2, accelerates, brakes and prints once at the target', () => {
  const m = createStepperModel();
  m.stepTo(10);
  expect(m.state.steps).toBe(0);
  m.init({ ...defaults, round: 1 });
  m.stepTo(1);
  expect(m.state).toMatchObject({ line: 16, total: 2816, steps: 0 });
  m.stepTo(3);
  expect(m.state).toMatchObject({ steps: 6, rate: 120, line: 17 });
  const snap = m.snapshot();
  const end = 1 + Math.ceil(m.state.duration * 20);
  m.stepTo(end - 1);
  expect(m.state.serial).toEqual([]);
  m.stepTo(end);
  expect(m.state).toMatchObject({ position: 768, steps: 2816, rate: 0, line: 19 });
  m.stepTo(end + 1);
  expect(m.state.serial).toEqual(['AGAIN']);
  m.restore(snap);
  expect(m.state.steps).toBe(6);
  m.reset();
  expect(m.state.ms).toBe(0);
});

it('wraps in both directions and limits triangular and trapezoidal profiles', () => {
  const m = createStepperModel();
  for (const dir of ['cw', 'ccw']) {
    m.init({ dir, speed: 28, accel: 200, turns: 0, round: 1 });
    expect(m.state.total).toBe(dir === 'cw' ? 768 : 1280);
    for (let i = 1; i <= 120; i++) {
      m.stepTo(i);
      expect(m.state.coils.filter(Boolean)).toHaveLength(2);
      expect(m.state.rate).toBeLessThanOrEqual(Math.sqrt(200 * m.state.total));
    }
    expect(m.state.position).toBe(768);
  }
  m.init({ ...defaults, speed: 6, turns: 3, accel: 3000, round: 2 });
  m.stepTo(20);
  expect(m.state.rate).toBeCloseTo(204.8);
  for (const edit of [{ speed: 29 }, { accel: 250 }, { turns: 4 }, { dir: 'x' }, { round: -1 }]) {
    expect(m.setParameters({ ...defaults, ...edit }).ok).toBe(false);
    expect(m.state.ms).toBe(1000);
  }
});
