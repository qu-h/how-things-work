import { expect, it } from 'vitest';
import { createLogicModel, type Gate } from './index';

const expected = { and: '0001', or: '0111', not: '10', nand: '1110', nor: '1000', xor: '0110' };

it.each(Object.keys(expected) as Gate[])('checks every input and row for %s', gate => {
  const model = createLogicModel();
  for (const a of [false, true]) for (const b of [false, true]) {
    expect(model.setParameters({ gate, a, b }).ok).toBe(true);
    const { rows, current, y } = model.state;
    const index = gate === 'not' ? Number(a) : 2 * Number(a) + Number(b);
    expect(current).toBe(index);
    expect(rows.map(row => Number(row.y)).join('')).toBe(expected[gate]);
    expect(y).toBe(expected[gate][index] === '1');
    expect(rows[current]).toEqual({ a, b: gate === 'not' ? null : b, y });
  }
});

it('keeps the result stable across steps, reset and snapshot replay', () => {
  const model = createLogicModel();
  model.init({ gate: 'xor', a: true, b: false });
  model.stepTo(7);
  const saved = model.snapshot();
  const previous = model.state;
  model.reset();
  expect(model.state).toEqual({ ...previous, step: 0 });
  model.setParameters({ ...saved.parameters, b: true });
  expect(model.state.y).toBe(false);
  model.restore(saved);
  expect(model.state).toEqual(previous);
  expect(model.state.parameters).not.toBe(saved.parameters);
  model.dispose();
});

it('rejects malformed inputs and invalid steps atomically', () => {
  const model = createLogicModel();
  const before = model.state;
  for (const patch of [{ gate: 'constructor' }, { gate: 'unknown' }, { a: 1 }, { b: '0' }]) {
    const p = { ...before.parameters, ...patch } as typeof before.parameters;
    expect(model.setParameters(p).ok).toBe(false);
    expect(() => model.init(p)).toThrow(RangeError);
  }
  for (const step of [-1, 0.5, Infinity, NaN, 2 ** 53]) {
    expect(() => model.stepTo(step)).toThrow(RangeError);
  }
  expect(model.state).toBe(before);
});
