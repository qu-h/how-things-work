import { expect, it } from 'vitest';
import lesson from '../../../../../content/system-design/load-balancing/lesson.json';
import { createModel, scene } from './index';

it('matches the shell and supports bounds, reset and direct jumps', () => {
  expect(scene.steps.map(s => s.id)).toEqual(lesson.steps);
  const model = createModel();
  for (const bad of [-1, 0.5, NaN, lesson.steps.length]) expect(() => model.stepTo(bad)).toThrow();
  model.stepTo(lesson.steps.length - 1);
  const last = model.snapshot();
  model.reset();
  expect(model.state.step.id).toBe('hotspot');
  model.restore(last);
  expect(model.state.step.id).toBe('recap');
});

it('excludes failed or draining servers and switches the entry point', () => {
  const model = createModel();
  model.stepTo(5);
  expect(model.state.step.flows.filter(f => f.kind === 'request').map(f => f.route.at(-1))).toEqual(['a', 'b']);
  model.stepTo(6);
  expect(model.state.step.metrics).toMatchObject({ p95: null, errors: 100 });
  model.stepTo(8);
  expect(model.state.step.flows.every(f => f.route.includes('backup'))).toBe(true);
  model.stepTo(10);
  expect(model.state.step.flows.map(f => f.route.at(-1))).toEqual(['a', 'c']);
});
