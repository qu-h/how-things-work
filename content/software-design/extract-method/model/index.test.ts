import { expect, it } from 'vitest';
import { after, before, createExtractModel, shipping } from './index';

it.each([
  [0, 5, 5], [12, 5, 17], [49, 5, 54], [50, 0, 50], [51, 0, 51], [100, 0, 100],
])('preserves checkout for subtotal %i', (total, fee, due) => {
  expect(before(total)).toBe(due);
  expect(shipping(total)).toBe(fee);
  expect(after(total)).toBe(due);
});

it('preserves results throughout the slider range and all stages', () => {
  const model = createExtractModel();
  for (let total = 0; total <= 100; total++) {
    expect(model.setParameters({ total }).ok).toBe(true);
    for (let step = 0; step < 4; step++) {
      model.stepTo(step);
      expect(model.state).toMatchObject({ step, total, before: before(total), after: before(total) });
    }
  }
});

it('restores a comparison and resets the stage while keeping the input', () => {
  const model = createExtractModel();
  model.init({ total: 50 });
  model.stepTo(3);
  const saved = model.snapshot();
  model.setParameters({ total: 49 });
  expect(model.state.after).toBe(54);
  model.restore(saved);
  expect(model.state).toMatchObject({ step: 3, after: 50 });
  model.reset();
  expect(model.snapshot()).toEqual({ step: 0, total: 50 });
});

it('rejects invalid changes atomically', () => {
  const model = createExtractModel();
  const initial = model.snapshot();
  for (const total of [-1, 101, NaN, Infinity, 1.5]) {
    expect(model.setParameters({ total }).ok).toBe(false);
    expect(() => model.init({ total })).toThrow(RangeError);
  }
  for (const step of [-1, 4, 0.5, NaN]) {
    expect(() => model.stepTo(step)).toThrow(RangeError);
    expect(() => model.restore({ step, total: 20 })).toThrow(RangeError);
  }
  expect(model.snapshot()).toEqual(initial);
});
