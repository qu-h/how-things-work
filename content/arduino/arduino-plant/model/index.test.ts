import { expect, it } from 'vitest';
import { createModel, defaults, sketchCode } from './index';

it('samples at 500 ms, holds the boundary and replays watering', () => {
  const m = createModel();
  expect(m.state).toMatchObject({ raw: 390, moisture: 50 });
  m.stepTo(9);
  expect(m.state.serial).toEqual(['50']);
  expect(sketchCode(m.state).split('\n')[m.state.line - 1]).toContain('delay');
  m.stepTo(40);
  expect(m.state).toMatchObject({ moisture: 30, line: 37 });
  m.stepTo(50);
  expect(m.state.line).toBe(33);
  const snap = m.snapshot();
  m.setParameters({ ...defaults, water: '2500,2500,2500,2500,' });
  expect(m.state).toMatchObject({ moisture: 100, line: 35 });
  m.restore(snap);
  expect(m.state.moisture).toBe(25);
  m.stepTo(150);
  expect(m.state.moisture).toBe(0);
  m.reset();
  expect(m.state.ms).toBe(0);
});
it('guards calibration and invalid settings', () => {
  const m = createModel();
  m.setParameters({ ...defaults, dry: 400, wet: 400 });
  expect(m.state.moisture).toBeNull();
  expect(m.setParameters({ ...defaults, dry: 399 }).ok).toBe(false);
  expect(m.state.serial).toEqual([]);
  m.setParameters({ ...defaults, wet: 400 });
  expect(m.state.moisture).toBe(100);
});
