import { expect, it } from 'vitest';
import lesson from '../../../../../content/system-design/napkin-math/lesson.json';
import { createModel, scene } from './index';

it('aligns shell steps, rejects invalid indices and restores direct jumps', () => {
  expect(scene.steps.map(step => step.id)).toEqual(lesson.steps);
  const model = createModel();
  for (const index of [-1, NaN, 0.5, lesson.steps.length]) expect(() => model.stepTo(index)).toThrow();
  model.stepTo(lesson.steps.length - 1);
  const last = model.snapshot();
  model.reset();
  expect(model.state.step.id).toBe('idea');
  model.restore(last);
  expect(model.state.step.id).toBe('recap');
});

it('checks scenario arithmetic and routing', () => {
  const model = createModel();
  expect(model.state.step.metrics.avg).toBeNull();
  model.stepTo(3);
  const { avg, peak, servers } = model.state.step.metrics;
  expect(avg).toBe(Math.round(200_000_000 / 86400 / 100) * 100);
  expect(peak).toBe(Math.ceil(3 * 200_000_000 / 86400 / 1000) * 1000);
  expect(Number(peak) / Number(servers)).toBe(700);
  expect(model.state.entities.some(e => e.id === 'single')).toBe(false);
  model.stepTo(4);
  expect(model.state.step.metrics.storage).toEqual({ vi: '730 TB', en: '730 TB' });
});
