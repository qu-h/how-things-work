// Internal separators are derived from child minima. Only leaves own entries.
export interface Page {
  readonly keys: readonly number[];
  readonly children: readonly Page[];
}
export const empty: Page = { keys: [], children: [] };

function minimum(page: Page): number {
  return page.children.length ? minimum(page.children[0]!) : page.keys[0]!;
}

function branch(children: Page[]): Page {
  return { keys: children.slice(1).map(minimum), children };
}

export function search(root: Page, key: number) {
  const path = [root];
  let page = root;
  let comparisons = 0;
  for (;;) {
    let slot = 0;
    for (const value of page.keys) {
      comparisons++;
      if (key < value || (!page.children.length && key === value)) break;
      slot++;
    }
    if (!page.children.length) return { path, comparisons, found: page.keys[slot] === key, slot };
    page = page.children[slot]!;
    path.push(page);
  }
}

export type Event = 'duplicate' | 'insert' | 'overflow' | 'splitLeaf' | 'splitBranch';
export function insert(root: Page, key: number, order: number,
  emit?: (root: Page, event: Event, focus: Page[]) => void): Page {
  if (!Number.isSafeInteger(order) || order < 3 || !Number.isSafeInteger(key)) {
    throw new RangeError('Expected an integer key and order ≥ 3');
  }
  const { path, found, slot } = search(root, key);
  const leaf = path.pop()!;
  if (found) {
    emit?.(root, 'duplicate', [leaf]);
    return root;
  }
  const keys = [...leaf.keys];
  keys.splice(slot, 0, key);
  let current: Page = { keys, children: [] };
  // Rebuild only the modified path, keeping earlier frames intact.
  const slots = path.map((parent, i) => parent.children.indexOf(path[i + 1] ?? leaf));
  function replace(depth: number, pages: Page[]) {
    const children = [...path[depth]!.children];
    children.splice(slots[depth]!, 1, ...pages);
    return branch(children);
  }
  function publish(event: Event, focus: Page[]) {
    let tree = current;
    for (let i = path.length - 1; i >= 0; i--) tree = replace(i, [tree]);
    emit?.(tree, event, focus);
    return tree;
  }
  if (keys.length < order) return publish('insert', [current]);
  if (emit) publish('overflow', [current]);
  for (;;) {
    const internal = current.children.length > 0;
    const cut = Math.floor((internal ? current.children.length : current.keys.length) / 2);
    const pair = internal
      ? [branch(current.children.slice(0, cut)), branch(current.children.slice(cut))]
      : [{ keys: current.keys.slice(0, cut), children: [] },
         { keys: current.keys.slice(cut), children: [] }];
    current = path.length ? replace(path.length - 1, pair) : branch(pair);
    path.pop();
    const tree = publish(internal ? 'splitBranch' : 'splitLeaf', pair);
    if (current.children.length <= order) return tree;
  }
}
