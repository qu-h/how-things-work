import { expect, it } from 'vitest';
import lesson from '../../../../../content/system-design/vertical-horizontal/lesson.json';
import { createModel, scene } from './index';

it('matches the shell and supports bounds, reset and direct jumps', () => {
  expect(scene.steps.map(s => s.id)).toEqual(lesson.steps);
  const model = createModel();
  for (const bad of [-1, 0.5, NaN, lesson.steps.length]) expect(() => model.stepTo(bad)).toThrow();
  model.stepTo(lesson.steps.length - 1);
  const last = model.snapshot();
  model.reset();
  expect(model.state.step.id).toBe('single');
  model.restore(last);
  expect(model.state.step.id).toBe('recap');
});

it('distinguishes lost capacity from fixed routing and checks night savings', () => {
  const model = createModel();
  model.stepTo(4);
  expect(model.state.step.metrics).toMatchObject({ errors: 100, p95: null });
  model.stepTo(6);
  const peakCost = Number(model.state.step.metrics.cost);
  model.stepTo(7);
  expect(model.state.step.flows).toHaveLength(2);
  expect(Number(model.state.step.metrics.cost) / peakCost).toBe(0.75);
  model.stepTo(9);
  const { flows, metrics } = model.state.step;
  expect(flows.filter(f => f.kind === 'failure').length * 100 / flows.length).toBe(metrics.errors);
});
