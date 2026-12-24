import { expect, it } from 'vitest';
import { createSceneModel, type SceneLesson } from './index';

const label = { vi: 'Nút', en: 'Node' };
const scene: SceneLesson = {
  id: 'demo',
  entities: ['a', 'b', 'c'].map((id, i) => ({ id, label, kind: 'generic', x: 90 + 200 * i, y: 130 })),
  links: [['a', 'b'], ['b', 'c']], legend: { message: label }, metrics: [],
  steps: [{ id: 'start', title: label, chapter: label, body: [label], changes: [], metrics: {},
    flows: [{ route: ['a', 'b', 'c'], caption: label, kind: 'message' }] }],
};
const start = scene.steps[0]!;

it('checks every hop, including hidden nodes, rates, and ambiguous identifiers', () => {
  for (const route of [['a'], ['a', 'b', 'unknown'], ['a', 'c']]) {
    expect(() => createSceneModel({ ...scene, steps: [{ ...start,
      flows: [{ ...start.flows[0]!, route }] }] })).toThrow();
  }
  expect(() => createSceneModel({ ...scene, steps: [{ ...start, removed: ['b'] }] })).toThrow();
  expect(() => createSceneModel({ ...scene, steps: [{ ...start,
    flows: [{ ...start.flows[0]!, rate: 0 }] }] })).toThrow();
  expect(() => createSceneModel({ ...scene, steps: [start, start] })).toThrow();
});

it('resolves changes independently of playback history and rejects invalid restores atomically', () => {
  const model = createSceneModel({ ...scene, steps: [start,
    { ...start, id: 'hide', removed: ['b'], flows: [] },
    { ...start, id: 'show', added: ['b'] }] });
  model.init({});
  model.stepTo(2);
  expect(model.state.entities).toHaveLength(3);
  model.stepTo(1);
  const snapshot = model.snapshot();
  model.reset();
  model.restore(snapshot);
  snapshot.index = 2;
  expect(model.state.entities.map(e => e.id)).toEqual(['a', 'c']);
  expect(() => model.restore({ ...snapshot, lessonId: 'other' })).toThrow();
  expect(() => model.restore({ ...snapshot, index: 3 })).toThrow();
  expect(model.setParameters({ unexpected: true }).ok).toBe(false);
  expect(model.state.index).toBe(1);
});
