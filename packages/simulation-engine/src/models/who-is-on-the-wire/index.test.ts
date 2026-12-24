import { expect, it } from 'vitest';
import lesson from '../../../../../content/security/who-is-on-the-wire/lesson.json';
import { createModel, scene } from './index';

it('matches manifest order and restores a direct jump after reset', () => {
  expect(scene.steps.map(step => step.id)).toEqual(lesson.steps);
  const model = createModel();
  for (const index of [-1, NaN, 0.5, lesson.steps.length]) expect(() => model.stepTo(index)).toThrow();
  model.stepTo(lesson.steps.length - 1);
  const saved = model.snapshot();
  model.reset();
  expect(model.state.step.id).toBe('message');
  model.restore(saved);
  expect(model.state.step.id).toBe('recap');
});

it('tracks the defenses and routes in the experiment', () => {
  const model = createModel();
  model.stepTo(4);
  expect(model.state.step.metrics).toMatchObject({ hops: 5, malloryChanges: { en: 'Yes' } });
  model.stepTo(8);
  expect(model.state.step.metrics).toMatchObject({ hops: 5, eveReads: { en: 'No' }, malloryChanges: { en: 'Detected' } });
  expect(model.state.step.flows[0]?.route).toHaveLength(6);
  model.stepTo(6);
  expect(model.state.step.flows[0]?.route.at(-1)).toBe('mallory');
});
