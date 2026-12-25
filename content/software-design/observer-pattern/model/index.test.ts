import { expect, it } from 'vitest';
import { createObserverModel } from './index';

it('delivers once per active Observer and retains the last delivered score', () => {
  const m = createObserverModel();
  m.init({ value: 0 });
  m.stepTo(1);
  expect(m.state.log[0]).toMatchObject({ recipients: [] });
  m.toggle('B');
  m.toggle('A');
  m.stepTo(2);
  const previous = m.state;
  m.toggle('B');
  m.setParameters({ value: 100 });
  m.stepTo(3);
  expect(m.state.received).toEqual({ A: 100, B: 0, C: null });
  expect(previous.received.A).toBe(0);
  expect(previous.log.at(-1)).toMatchObject({ recipients: ['B', 'A'] });
  m.toggle('B');
  m.stepTo(4);
  expect(m.state.log.at(-1)).toMatchObject({ recipients: ['A', 'B'] });
  m.reset();
  expect(m.state).toEqual({ step: 0, active: [], value: 100, log: [], received: { A: null, B: null, C: null } });
});

it('bounds history, isolates snapshots and rejects invalid transitions atomically', () => {
  const m = createObserverModel();
  m.toggle('C');
  const saved = m.snapshot();
  m.stepTo(20);
  expect(m.state.log).toHaveLength(8);
  expect(m.state.log[0]).toMatchObject({ step: 13 });
  const current = m.state;
  for (const n of [-1, 101, NaN, Infinity, 1.5]) {
    expect(m.setParameters({ value: n }).ok).toBe(false);
  }
  for (const n of [19, NaN, Infinity, 20.5]) expect(() => m.stepTo(n)).toThrow();
  m.stepTo(20);
  expect(m.state).toBe(current);
  m.restore(saved);
  saved.value = 75;
  expect(m.state.value).toBe(10);
  expect(m.state.active).toEqual(['C']);
});
