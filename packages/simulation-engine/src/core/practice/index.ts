import { createSceneModel, type SceneLesson, type SceneText } from '../scene';
import type { ParameterValues } from '../lesson-view';
import type { ParameterResult } from '../model';

export interface PracticeFrame {
  scene: SceneLesson;
  values: Readonly<Record<string, { value: SceneText; tone: 'good' | 'bad' | 'warn' | 'none' }>>;
}
export interface PracticeOption {
  id: string;
  text: SceneText;
  verdict: 'best' | 'ok' | 'bad';
  explanation: SceneText;
  outcome: PracticeFrame;
}
export interface DrillQuestion {
  id: string;
  prompt: SceneText;
  answer: number;
  unit: SceneText;
  tolerance: { factor: number } | { absolute: number };
  working: readonly SceneText[];
}
interface Base {
  id: string;
  brief: SceneText;
  takeaway: SceneText;
}
export interface ChoiceScenario extends Base {
  kind: 'incident' | 'spot';
  ask: SceneText;
  start: PracticeFrame;
  gauges: readonly { id: string; label: SceneText }[];
  options: readonly PracticeOption[];
}
export interface DrillScenario extends Base {
  kind: 'drill';
  questions: readonly DrillQuestion[] | ((seed: number) => readonly DrillQuestion[]);
}
export type PracticeScenario = ChoiceScenario | DrillScenario;
type Attempt = { id: string; answer: number | null; revealed: boolean };
export interface PracticeSnapshot {
  scenarioId: string;
  seed: number;
  choice: string | null;
  revealed: boolean;
  attempts: readonly Attempt[];
}

function accepts(q: DrillQuestion, value: number) {
  const t = q.tolerance;
  if ('absolute' in t) return Math.abs(value - q.answer) <= t.absolute;
  const a = q.answer / t.factor, b = q.answer * t.factor;
  return value >= Math.min(a, b) && value <= Math.max(a, b);
}

function questionsFor(scenario: PracticeScenario, seed: number): readonly DrillQuestion[] {
  if (scenario.kind !== 'drill') return [];
  const qs = typeof scenario.questions === 'function' ? scenario.questions(seed) : scenario.questions;
  if (!qs.length || new Set(qs.map(q => q.id)).size !== qs.length) throw new Error('Invalid question IDs');
  for (const q of qs) {
    const t = q.tolerance;
    if (!q.id || !q.working.length || !Number.isFinite(q.answer) ||
      ('factor' in t ? !Number.isFinite(t.factor) || t.factor < 1 :
        !Number.isFinite(t.absolute) || t.absolute < 0)) throw new Error('Invalid drill question');
  }
  return qs;
}

export function createPracticeModel(scenario: PracticeScenario) {
  const options = scenario.kind === 'drill' ? [] : scenario.options;
  const best = options.find(o => o.verdict === 'best');
  if (scenario.kind !== 'drill') {
    if (!best || new Set(options.map(o => o.id)).size !== options.length) throw new Error('Invalid choices');
    for (const frame of [scenario.start, ...options.map(o => o.outcome)]) {
      if (frame.scene.steps.length !== 1 || scenario.gauges.some(g => !frame.values[g.id])) {
        throw new Error('Expected one scene step and all gauges');
      }
      createSceneModel(frame.scene);
    }
    if (scenario.kind === 'spot') {
      const nodes = createSceneModel(scenario.start.scene).state.entities;
      if (options.some(o => !nodes.some(n => n.id === o.id))) throw new Error('Unknown spot target');
    }
  }
  function empty(seed: number): PracticeSnapshot {
    return { scenarioId: scenario.id, seed, choice: null, revealed: false, attempts: [] };
  }
  let initialSeed = 0;
  let data = empty(0);
  let questions = questionsFor(scenario, 0);
  function restore(s: PracticeSnapshot) {
    if (s.scenarioId !== scenario.id || !Number.isInteger(s.seed) || s.seed < 0 || s.seed > 0xffffffff ||
      typeof s.revealed !== 'boolean' || !Array.isArray(s.attempts) ||
      (s.choice !== null && !options.some(o => o.id === s.choice)) ||
      (s.revealed && (!best || s.choice !== best.id))) throw new RangeError('Invalid practice snapshot');
    const qs = questionsFor(scenario, s.seed);
    const ids = new Set<string>();
    for (const a of s.attempts) {
      if (!qs.some(q => q.id === a.id) || ids.has(a.id) || typeof a.revealed !== 'boolean' ||
        !(Number.isFinite(a.answer) || (a.answer === null && a.revealed))) throw new RangeError('Invalid attempt');
      ids.add(a.id);
    }
    data = { ...s, attempts: s.attempts.map(a => ({ ...a })) };
    questions = qs;
  }
  function question(id: string) {
    const q = questions.find(item => item.id === id);
    if (!q) throw new RangeError('Unknown question');
    return q;
  }
  function retry(id?: string) {
    if (id === undefined) data = empty(data.seed);
    else {
      question(id);
      data = { ...data, attempts: data.attempts.filter(a => a.id !== id) };
    }
  }
  function record(a: Attempt) {
    retry(a.id);
    data = { ...data, attempts: [...data.attempts, a] };
  }
  function setParameters(p: ParameterValues): ParameterResult {
    return Object.keys(p).length ? { ok: false, issues: [{ path: [], message: 'No practice parameters' }] } : { ok: true };
  }
  return {
    get state() {
      const option = options.find(o => o.id === data.choice);
      return {
        option, revealed: data.revealed, seed: data.seed,
        frame: scenario.kind === 'drill' ? undefined : option?.outcome ?? scenario.start,
        questions: questions.map(q => {
          const a = data.attempts.find(item => item.id === q.id);
          const answer = a?.answer ?? null;
          return { ...q, submitted: answer, revealed: !!a?.revealed,
            correct: answer === null ? null : accepts(q, answer) };
        }),
      };
    },
    init(p: ParameterValues, seed = 0) {
      if (!setParameters(p).ok) throw new RangeError('No practice parameters');
      restore(empty(seed));
      initialSeed = seed;
    },
    setParameters, restore, retry,
    reset() { restore(empty(initialSeed)); },
    snapshot: (): PracticeSnapshot => ({ ...data, attempts: data.attempts.map(a => ({ ...a })) }),
    choose(id: string) {
      if (!options.some(o => o.id === id)) throw new RangeError('Unknown option');
      data = { ...data, choice: id, revealed: false };
    },
    check(id: string, answer: number) {
      const q = question(id);
      if (!Number.isFinite(answer)) throw new RangeError('Expected a finite number');
      record({ id, answer, revealed: false });
      return accepts(q, answer);
    },
    reveal(id?: string) {
      if (scenario.kind === 'drill') {
        if (id === undefined) throw new RangeError('Expected question ID');
        record({ id, answer: data.attempts.find(a => a.id === id)?.answer ?? null, revealed: true });
      } else data = { ...data, choice: best!.id, revealed: true };
    },
    nextRound() {
      if (scenario.kind !== 'drill') throw new RangeError('Expected drill');
      restore(empty((data.seed + 1) >>> 0));
    },
    dispose() { /* No external resources. */ },
  };
}
