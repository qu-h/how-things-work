import { expect, it } from 'vitest';
import { createConductorsModel, samples, type Material } from './index';

it('models the series current, lamp power and tiny leakage for all samples', () => {
  const model = createConductorsModel();
  for (const material of Object.keys(samples) as Material[]) {
    model.init({ material });
    const { current, brightness, lit } = model.state;
    expect(current * (10 + samples[material])).toBeCloseTo(3, 9);
    expect(brightness).toBeCloseTo((current / 0.3) ** 2, 9);
    expect(lit).toBe(!['wood', 'rubber'].includes(material));
  }
});
it('preserves observations, rejects invalid input and resets with the selected sample', () => {
  const model = createConductorsModel();
  const before = model.state;
  model.stepTo(3);
  const snapshot = model.snapshot();
  model.setParameters({ material: 'graphite' });
  expect(model.state.current).toBeCloseTo(0.2);
  expect(model.setParameters({ material: 'constructor' as Material }).ok).toBe(false);
  expect(() => model.stepTo(-1)).toThrow();
  model.reset();
  expect(model.snapshot()).toEqual({ material: 'graphite', step: 0 });
  model.restore(snapshot);
  expect(model.state).toEqual({ ...before, step: 3 });
});
