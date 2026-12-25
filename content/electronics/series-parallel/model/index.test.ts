import { expect, it } from 'vitest';
import { createCircuitModel } from './index';

it('solves a voltage divider and then adds parallel branches', () => {
  const model = createCircuitModel();
  const p = model.state.parameters;
  expect(model.state).toMatchObject({ equivalent: 300, total: 0.02,
    resistors: [{ drop: 2 }, { drop: 4 }] });
  model.setParameters({ ...p, r3: 10 });
  expect(model.state.equivalent).toBe(300);
  model.setParameters({ ...p, parallel: true, third: true });
  expect(model.state.equivalent).toBeCloseTo(600 / 11, 10);
  expect(model.state.resistors.map(r => r.current)).toEqual([0.06, 0.03, 0.02]);
});

it('satisfies Ohm, KCL and KVL at both limits and intermediate settings', () => {
  const model = createCircuitModel();
  for (const third of [false, true]) for (const parallel of [false, true])
    for (const voltage of [0, 7, 24]) for (const r1 of [10, 230, 1000])
      for (const r2 of [10, 1000]) for (const r3 of [10, 1000]) {
        model.init({ voltage, r1, r2, r3, third, parallel });
        const { total, equivalent, resistors } = model.state;
        expect(resistors).toHaveLength(third ? 3 : 2);
        expect(total * equivalent).toBeCloseTo(voltage, 10);
        for (const r of resistors) {
          expect(r.current * r.resistance).toBeCloseTo(r.drop, 10);
          if (parallel) expect(r.drop).toBe(voltage);
          else expect(r.current).toBe(total);
        }
        const sum = resistors.reduce((s, r) => s + (parallel ? r.current : r.drop), 0);
        expect(sum).toBeCloseTo(parallel ? total : voltage, 10);
      }
});

it('rejects invalid changes atomically and restores independent observations', () => {
  const model = createCircuitModel();
  const before = model.state;
  for (const invalid of [{ voltage: -1 }, { voltage: 25 }, { r1: NaN }, { r2: 15 },
    { r3: 1010 }, { r1: 0 }, { third: 1 }, { parallel: null }]) {
    expect(model.setParameters({ ...before.parameters, ...invalid } as typeof before.parameters).ok).toBe(false);
    expect(model.state).toBe(before);
  }
  expect(() => model.stepTo(1.5)).toThrow();
  model.stepTo(4);
  const snapshot = model.snapshot();
  model.setParameters({ ...before.parameters, third: true });
  model.reset();
  expect(model.state.step).toBe(0);
  expect(model.state.resistors).toHaveLength(3);
  model.restore(snapshot);
  expect(model.state).toEqual({ ...before, step: 4 });
  expect(model.state.parameters).not.toBe(snapshot.parameters);
  model.dispose();
});
