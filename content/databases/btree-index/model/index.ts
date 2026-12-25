import type { StepBasedModel } from '@htw/simulation-engine/core/model';
import { empty, insert, search, type Event, type Page } from './tree';

export interface Inputs { order: number; insertion: number; query: number }
const defaults = { order: 4, insertion: 85, query: 85 };
const original = [10, 20, 30, 40, 50, 60, 70, 80, 90];
interface Frame {
  root: Page;
  event: Event | 'start' | 'route' | 'found' | 'missing';
  focus: Page[];
  comparisons?: number;
  scan?: number;
}

function invalid(p: Inputs) {
  return (['order', 'insertion', 'query'] as const).filter(id =>
    !Number.isInteger(p[id]) || (id === 'order' ? p[id] < 3 || p[id] > 6 : p[id] < 1 || p[id] > 99));
}

export function frames(p: Inputs) {
  if (invalid(p).length) throw new RangeError('Invalid B+ tree parameters');
  const base = original.reduce((tree, key) => insert(tree, key, p.order), empty);
  const result: Frame[] = [{ root: base, event: 'start', focus: [] }];
  const root = insert(base, p.insertion, p.order, (tree, event, focus) =>
    result.push({ root: tree, event, focus }));
  const { path, comparisons, found } = search(root, p.query);
  for (let i = 1; i < path.length; i++) {
    result.push({ root, event: 'route', focus: path.slice(0, i) });
  }
  result.push({ root, event: found ? 'found' : 'missing', focus: path, comparisons,
    scan: original.length + Number(!original.includes(p.insertion)) });
  return result;
}

type Snapshot = Inputs & { step: number };
export function createBtreeModel(): StepBasedModel<Inputs, Frame, Snapshot> {
  let params = { ...defaults };
  let sequence = frames(params);
  let step = 0;
  function check(index: number, list = sequence) {
    if (!Number.isInteger(index) || !list[index]) throw new RangeError('Invalid frame');
    return index;
  }
  function load(p: Inputs, index = 0) {
    const next = frames(p);
    step = check(index, next);
    sequence = next;
    params = { order: p.order, insertion: p.insertion, query: p.query };
  }
  return {
    kind: 'step-based',
    get state() { return sequence[step]!; },
    init(p) { load(p); },
    reset() { step = 0; },
    stepTo(index) { step = check(index); },
    setParameters(p) {
      const issues = invalid(p).map(id => ({ path: [id], message: 'Integer outside slider range' }));
      if (issues.length) return { ok: false, issues };
      load(p);
      return { ok: true };
    },
    snapshot() { return { ...params, step }; },
    restore(snapshot) { load(snapshot, snapshot.step); },
    dispose() { /* No external resources. */ },
  };
}
