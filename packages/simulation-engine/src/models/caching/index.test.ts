import { expect, it } from 'vitest';
import lesson from '../../../../../content/system-design/caching/lesson.json';
import { createModel, scene } from './index';

it('matches the shell and supports bounds, reset and direct jumps', () => {
  expect(scene.steps.map(s => s.id)).toEqual(lesson.steps);
  const model = createModel();
  for (const bad of [-1, 0.5, NaN, lesson.steps.length]) expect(() => model.stepTo(bad)).toThrow();
  model.stepTo(lesson.steps.length - 1);
  const last = model.snapshot();
  model.reset();
  expect(model.state.step.id).toBe('direct');
  model.restore(last);
  expect(model.state.step.id).toBe('recap');
});

it('separates hits from freshness and models coalescing', () => {
  const model = createModel();
  expect(model.state.entities.some(e => e.kind === 'cache')).toBe(false);
  model.stepTo(3);
  expect(model.state.entities.some(e => e.kind === 'cache')).toBe(true);
  expect(100 - Number(model.state.step.metrics.hitRate)).toBe(5);
  expect(model.state.step.flows.flatMap(f => f.route)).not.toContain('db');
  model.stepTo(4);
  expect(model.state.step.metrics).toMatchObject({ p95: 25, fresh: { en: 'Stale' } });
  model.stepTo(7);
  expect(model.state.step.metrics.dbLoad).toBe(100);
  model.stepTo(8);
  expect(model.state.step.metrics.dbLoad).toBe(9);
});
