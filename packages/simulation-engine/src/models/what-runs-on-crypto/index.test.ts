import { expect, it } from 'vitest';
import lesson from '../../../../../content/security/what-runs-on-crypto/lesson.json';
import { createModel, scene } from './index';

it('matches manifest order and restores a direct jump after reset', () => {
  expect(scene.steps.map(step => step.id)).toEqual(lesson.steps);
  const model = createModel();
  for (const index of [-1, NaN, 0.5, lesson.steps.length]) expect(() => model.stepTo(index)).toThrow();
  model.stepTo(lesson.steps.length - 1);
  const saved = model.snapshot();
  model.reset();
  expect(model.state.step.id).toBe('morning');
  model.restore(saved);
  expect(model.state.step.id).toBe('recap');
});

it('tracks the defenses and routes in the experiment', () => {
  const model = createModel();
  model.stepTo(5);
  expect(model.state.step.metrics).toMatchObject({ lockedLinks: 5, stones: 4 });
  model.stepTo(6);
  expect(model.state.step.metrics).toEqual({ lockedLinks: 1, stones: 2, eveReads: null });
  expect(model.state.step.flows.map(f => f.route)).toEqual([['phone', 'tower']]);
  model.stepTo(2);
  expect(model.state.step.metrics.eveReads).toMatchObject({ en: 'Yes' });
});
