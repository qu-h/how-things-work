import type { StepBasedModel } from '../model';
import type { ParameterValues } from '../lesson-view';

export type SceneText = Readonly<{ vi: string; en: string }>;
export interface SceneEntity {
  id: string;
  kind: 'client' | 'server' | 'database' | 'cache' | 'queue' | 'attacker' | 'key'
    | 'certificate' | 'bank' | 'device' | 'generic';
  label: SceneText;
  x: number;
  y: number;
}
export interface SceneFlow {
  route: readonly string[];
  kind: string;
  caption: SceneText;
  rate?: number;
  bounce?: boolean;
}
export interface SceneMetric {
  id: string;
  label: SceneText;
  unit?: string;
  direction: 'higher' | 'lower' | 'neutral';
  max?: number;
}
export interface SceneStep {
  id: string;
  chapter: SceneText;
  title: SceneText;
  body: readonly SceneText[];
  callout?: { kind: 'warn' | 'tip' | 'insight' | 'next'; text: SceneText };
  changes: readonly SceneText[];
  metrics: Readonly<Record<string, number | SceneText | null>>;
  visible?: readonly string[];
  highlighted?: readonly string[];
  added?: readonly string[];
  removed?: readonly string[];
  flows: readonly SceneFlow[];
}
export interface SceneLesson {
  id: string;
  entities: readonly SceneEntity[];
  links: readonly (readonly [string, string])[];
  metrics: readonly SceneMetric[];
  legend: Readonly<Record<string, SceneText>>;
  steps: readonly SceneStep[];
}

function unique(items: readonly { id: string }[]) {
  const ids = new Set(items.map(item => item.id));
  if (ids.size !== items.length || ids.has('')) throw new Error('Invalid or duplicate scene ID');
  return ids;
}

function prepare(scene: SceneLesson) {
  const ids = unique(scene.entities);
  unique(scene.steps);
  unique(scene.metrics);
  if (!scene.steps.length || !ids.size) throw new Error('Empty scene');
  for (const { x, y } of scene.entities) {
    if (!(x >= 70 && x <= 650 && y >= 30 && y <= 290)) throw new Error('Outside scene grid');
  }
  for (const [a, b] of scene.links) {
    if (a === b || !ids.has(a) || !ids.has(b)) throw new Error('Invalid scene link');
  }
  let visible = new Set(ids);
  return scene.steps.map((step, index) => {
    if (step.visible) visible = new Set(step.visible);
    for (const id of step.added ?? []) visible.add(id);
    for (const id of step.removed ?? []) {
      if (!ids.has(id)) throw new Error('Unknown removed entity');
      visible.delete(id);
    }
    if ([...visible].some(id => !ids.has(id)) || step.highlighted?.some(id => !visible.has(id))) {
      throw new Error('Invalid scene visibility');
    }
    for (const metric of scene.metrics) {
      const value = step.metrics[metric.id];
      if (value === undefined || (typeof value === 'number' && !Number.isFinite(value))) {
        throw new Error('Invalid metric: ' + metric.id);
      }
    }
    for (const { route, rate = 1, kind } of step.flows) {
      if (!Object.hasOwn(scene.legend, kind) || !Number.isFinite(rate) || rate <= 0 ||
          route.length < 2 || route.some(id => !visible.has(id))) throw new Error('Invalid scene flow');
      route.slice(1).forEach((to, i) => {
        const from = route[i];
        if (!scene.links.some(([a, b]) => (a === from && b === to) || (b === from && a === to))) {
          throw new Error('Missing scene link: ' + from + ' → ' + to);
        }
      });
    }
    return { index, step, entities: scene.entities.filter(e => visible.has(e.id)) };
  });
}

export type SceneState = ReturnType<typeof prepare>[number];
type Snapshot = { lessonId: string; index: number };

export function createSceneModel(scene: SceneLesson): StepBasedModel<ParameterValues, SceneState, Snapshot> {
  const frames = prepare(scene);
  let state = frames[0]!;
  function stepTo(index: number) {
    if (!Number.isInteger(index) || !frames[index]) throw new RangeError('Invalid scene step');
    state = frames[index]!;
  }
  return {
    kind: 'step-based',
    get state() { return state; },
    init(parameters) {
      if (Object.keys(parameters).length) throw new RangeError('Scenes have no parameters');
      stepTo(0);
    },
    setParameters(parameters) {
      return Object.keys(parameters).length
        ? { ok: false, issues: [{ path: [], message: 'Scenes have no parameters' }] }
        : { ok: true };
    },
    stepTo,
    reset() { stepTo(0); },
    snapshot: () => ({ lessonId: scene.id, index: state.index }),
    restore(snapshot) {
      if (snapshot.lessonId !== scene.id) throw new RangeError('Wrong scene');
      stepTo(snapshot.index);
    },
    dispose() { /* No external resources. */ },
  };
}
