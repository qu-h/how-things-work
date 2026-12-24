import { expect, it } from 'vitest';
import lesson from '../../../../../content/system-design/request-lifecycle/lesson.json';
import { createModel, scene } from './index';

it('aligns shell steps, rejects invalid indices and restores direct jumps', () => {
  expect(scene.steps.map(step => step.id)).toEqual(lesson.steps);
  const model = createModel();
  for (const index of [-1, NaN, 0.5, lesson.steps.length]) expect(() => model.stepTo(index)).toThrow();
  model.stepTo(lesson.steps.length - 1);
  const last = model.snapshot();
  model.reset();
  expect(model.state.step.id).toBe('start');
  model.restore(last);
  expect(model.state.step.id).toBe('recap');
});

it('checks scenario arithmetic and routing', () => {
  const model = createModel();
  for (const [i, step] of scene.steps.entries()) {
    model.stepTo(i);
    const { dns, connect, request, download, total } = step.metrics;
    if (i) expect(total).toBe(Number(dns) + Number(connect) + Number(request) + Number(download));
  }
  model.stepTo(7);
  expect(model.state.step.metrics.total).toBe(155 + 400 - 15);
  expect(model.state.step.flows[1]?.route).toEqual(['app', 'db']);
});
