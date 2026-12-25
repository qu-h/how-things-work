import { expect, it } from 'vitest';
import { createPistonModel, defaults, pose } from './index';

it.each([[0, 130], [90, Math.sqrt(9100)], [180, 70], [360, 130]] as const)(
  'locates the piston at %i degrees', (angle, expected) => {
    const { x, pinX, pinY } = pose(defaults, angle);
    expect(x).toBeCloseTo(expected);
    expect(Math.hypot(x - pinX, pinY)).toBeCloseTo(100);
  });

it('advances at the chosen rpm, restores angle and rejects impossible rods atomically', () => {
  const model = createPistonModel();
  model.step(0.5);
  const saved = model.snapshot();
  expect(saved.degrees).toBe(90);
  expect(model.setParameters({ ...defaults, length: 30 }).ok).toBe(false);
  expect(model.snapshot()).toEqual(saved);
  model.setParameters({ ...defaults, rpm: 60 });
  model.step(0.25);
  expect(model.state.x).toBeCloseTo(70);
  model.restore(saved);
  expect(model.snapshot()).toEqual(saved);
  expect(() => pose({ ...defaults, length: 20 }, 0)).toThrow(RangeError);
});
