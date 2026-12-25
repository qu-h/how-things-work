import { expect, it } from 'vitest';
import { createBtreeModel, frames } from './index';
import { empty, insert, search, type Page } from './tree';

it.each([3, 4, 5, 6])('preserves B+ invariants after every seeded insertion at order %i', order => {
  let seed = 71;
  let root = empty;
  const expected = new Set<number>();
  for (let i = 0; i < 200; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const key = seed % 301;
    root = insert(root, key, order);
    expected.add(key);
    const depths = new Set<number>();
    function visit(page: Page, depth: number): number[] {
      const { children, keys } = page;
      const count = children.length || keys.length;
      const min = children.length ? (depth ? Math.ceil(order / 2) : 2)
        : (depth ? Math.ceil((order - 1) / 2) : 1);
      if (count < min || count > (children.length ? order : order - 1)) throw Error('Fill bound');
      if (!children.length) {
        depths.add(depth);
        return [...keys];
      }
      const groups = children.map(child => visit(child, depth + 1));
      if (keys.length !== children.length - 1 || keys.some((k, j) => k !== groups[j + 1]![0])) {
        throw Error('Incorrect separator');
      }
      return groups.flat();
    }
    expect(visit(root, 0)).toEqual([...expected].sort((a, b) => a - b));
    expect(depths.size).toBe(1);
    expect(search(root, key).found).toBe(true);
  }
});

const p = { order: 4, insertion: 85, query: 85 };
it('shows cascading splits and counts three-way comparisons', () => {
  const list = frames(p);
  expect(list.map(f => f.event)).toEqual(['start', 'overflow', 'splitLeaf', 'splitBranch', 'route', 'route', 'found']);
  expect(list[0]!.root.keys).toEqual([30, 50, 70]);
  expect(list[2]!.root.keys).toEqual([30, 50, 70, 85]);
  expect(list[6]!.focus.map(page => page.keys)).toEqual([[50], [70, 85], [85, 90]]);
  expect(list[6]).toMatchObject({ comparisons: 4, scan: 10 });
  expect(frames({ ...p, insertion: 10, query: 99 }).at(-1)).toMatchObject({
    event: 'missing', comparisons: 6, scan: 9,
  });
});

it('validates parameters atomically and restores snapshots across reset', () => {
  const model = createBtreeModel();
  model.init(p);
  model.stepTo(3);
  const saved = model.snapshot();
  const before = model.state;
  for (const patch of [{ order: 2 }, { order: 7 }, { insertion: 0 }, { query: 100 }, { query: 1.5 }]) {
    expect(model.setParameters({ ...p, ...patch }).ok).toBe(false);
    expect(model.state).toBe(before);
  }
  expect(() => model.stepTo(-1)).toThrow();
  expect(() => model.stepTo(7)).toThrow();
  expect(model.setParameters({ order: 6, insertion: 1, query: 99 }).ok).toBe(true);
  model.restore(saved);
  saved.order = 3;
  expect(model.state).toEqual(before);
  model.reset();
  expect(model.snapshot()).toEqual({ ...p, step: 0 });
  model.dispose();
});
