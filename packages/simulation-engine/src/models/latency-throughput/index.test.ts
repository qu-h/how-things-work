import { expect, it } from 'vitest';
import lesson from '../../../../../content/system-design/latency-throughput/lesson.json';
import { createModel, scene } from './index';

it('aligns shell steps, rejects invalid indices and restores direct jumps', () => {
  expect(scene.steps.map(step => step.id)).toEqual(lesson.steps);
  const model = createModel();
  for (const index of [-1, NaN, 0.5, lesson.steps.length]) expect(() => model.stepTo(index)).toThrow();
  model.stepTo(lesson.steps.length - 1);
  const last = model.snapshot();
  model.reset();
  expect(model.state.step.id).toBe('light');
  model.restore(last);
  expect(model.state.step.id).toBe('recap');
});

it('checks scenario arithmetic and routing', () => {
  const model = createModel();
  for (const i of [0, 1, 2, 3, 4]) {
    model.stepTo(i);
    const { throughput, util, p50, p99 } = model.state.step.metrics;
    expect(util).toBe(Number(throughput) / (i === 4 ? 10 : 5));
    expect(Number(p99)).toBeGreaterThanOrEqual(Number(p50));
  }
  model.stepTo(7);
  expect(model.state.step.flows.filter(f => f.kind === 'tail')).toHaveLength(1);
  model.stepTo(8);
  expect(model.state.step.metrics.throughput).toBe(2000 * 25);
});
