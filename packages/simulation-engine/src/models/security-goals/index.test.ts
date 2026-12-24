import { expect, it } from 'vitest';
import lesson from '../../../../../content/security/security-goals/lesson.json';
import { createModel, scene } from './index';

it('matches manifest order and restores a direct jump after reset', () => {
  expect(scene.steps.map(step => step.id)).toEqual(lesson.steps);
  const model = createModel();
  for (const index of [-1, NaN, 0.5, lesson.steps.length]) expect(() => model.stepTo(index)).toThrow();
  model.stepTo(lesson.steps.length - 1);
  const saved = model.snapshot();
  model.reset();
  expect(model.state.step.id).toBe('pay');
  model.restore(saved);
  expect(model.state.step.id).toBe('recap');
});

it('tracks the defenses and routes in the experiment', () => {
  const model = createModel();
  expect(scene.steps.map(s => s.metrics.goalsMet)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
  model.stepTo(8);
  expect(model.state.step.flows.map(f => f.caption.en)).toEqual(['Accept order 41', 'Discard duplicate 41']);
  model.stepTo(9);
  expect(model.state.step.flows[0]?.route.at(-1)).toBe('net');
  model.stepTo(10);
  expect(model.state.step.flows.map(f => f.route.at(-1))).toEqual(['bank', 'filter']);
});
