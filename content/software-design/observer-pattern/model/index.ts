import type { StepBasedModel } from '@htw/simulation-engine/core/model';

export const observers = ['A', 'B', 'C'] as const;
type Id = typeof observers[number];
type Params = { value: number };
type Event =
  | { kind: 'subscribe' | 'unsubscribe'; id: Id }
  | { kind: 'notify'; step: number; value: number; recipients: readonly Id[] };
export interface State extends Params {
  step: number;
  active: readonly Id[];
  received: Readonly<Record<Id, number | null>>;
  log: readonly Event[];
}

function valid(value: number) {
  return Number.isInteger(value) && value >= 0 && value <= 100;
}

function initial(value: number): State {
  if (!valid(value)) throw new RangeError('Invalid score');
  return { value, step: 0, active: [], received: { A: null, B: null, C: null }, log: [] };
}

interface ObserverModel extends StepBasedModel<Params, State, State> {
  toggle(id: Id): void;
}

export function createObserverModel(): ObserverModel {
  let state = initial(10);
  function record(event: Event) {
    return [...state.log.slice(-7), event];
  }
  return {
    kind: 'step-based',
    get state() { return state; },
    init({ value }) { state = initial(value); },
    reset() { state = initial(state.value); },
    setParameters({ value }) {
      if (!valid(value)) return { ok: false, issues: [{ path: ['value'], message: 'Expected integer 0–100' }] };
      state = { ...state, value };
      return { ok: true };
    },
    toggle(id) {
      const remove = state.active.includes(id);
      state = {
        ...state,
        active: remove ? state.active.filter(item => item !== id) : [...state.active, id],
        log: record({ kind: remove ? 'unsubscribe' : 'subscribe', id }),
      };
    },
    stepTo(step) {
      if (!Number.isSafeInteger(step) || step < state.step) throw new RangeError('Invalid notification step');
      if (step === state.step) return;
      const received = { ...state.received };
      for (const id of state.active) received[id] = state.value;
      // Membership and payload stay fixed between explicit actions. Only the last eight events survive.
      for (let i = Math.max(state.step + 1, step - 7); i <= step; i++) {
        state = { ...state, step: i, received,
          log: record({ kind: 'notify', step: i, value: state.value, recipients: state.active }) };
      }
    },
    snapshot() { return structuredClone(state); },
    restore(snapshot) { state = structuredClone(snapshot); },
    dispose() { /* No timers or external subscriptions. */ },
  };
}
