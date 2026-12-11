import { describe, expect, it, vi } from 'vitest';
import { FixedTimestep, SeededRandom, Timeline, type ContinuousModel, type StepBasedModel } from '../index';

interface Params {
  gain: number;
}

interface Snapshot {
  value: number;
  gain: number;
  random: number;
}

function makeContinuous(seed = 42) {
  let gain = 1;
  let initialSeed = 0;
  let value = 0;
  const random = new SeededRandom();
  const model: ContinuousModel<Params, number, Snapshot> = {
    kind: 'continuous',
    get state() { return value; },
    init(parameters, seed = 0) {
      gain = parameters.gain;
      initialSeed = seed;
      model.reset();
    },
    reset() {
      value = 0;
      random.restore(initialSeed);
    },
    setParameters(parameters) {
      if (!Number.isFinite(parameters.gain) || parameters.gain <= 0) {
        return { ok: false, issues: [{ path: ['gain'], message: 'Gain must be positive and finite.' }] };
      }
      gain = parameters.gain;
      return { ok: true };
    },
    step(dt) { value += random.next() * gain * dt; },
    snapshot() { return { value, gain, random: random.snapshot() }; },
    restore(snapshot) {
      value = snapshot.value;
      gain = snapshot.gain;
      random.restore(snapshot.random);
    },
    dispose: vi.fn(),
  };
  model.init({ gain: 1 }, seed);
  return model;
}

describe('SeededRandom', () => {
  it('matches a known seed sequence and resumes from a snapshot', () => {
    const random = new SeededRandom(42);
    expect(random.next()).toBe(0.6011037519201636);
    const snapshot = random.snapshot();
    const second = random.next();
    expect(second).toBe(0.44829055899754167);
    random.restore(snapshot);
    expect(random.next()).toBe(second);
    expect(() => random.restore(-1)).toThrow(RangeError);
  });
});

describe('FixedTimestep', () => {
  it('carries fractional ticks and clears accumulated time on reset', () => {
    const clock = new FixedTimestep(0.1);
    const step = vi.fn();
    expect(clock.advance(0.04, step)).toBe(0);
    expect(clock.advance(0.26, step)).toBe(3);
    expect(step.mock.calls).toEqual([[0.1], [0.1], [0.1]]);
    clock.advance(0.05, step);
    clock.reset();
    expect(clock.advance(0.05, step)).toBe(0);
    expect(() => clock.advance(-1, step)).toThrow(RangeError);
  });
});

describe('Timeline', () => {
  it('produces the same result across frame rates with the same seed', () => {
    const slow = new Timeline(makeContinuous());
    const fast = new Timeline(makeContinuous());
    const different = new Timeline(makeContinuous(7));
    for (const timeline of [slow, fast, different]) timeline.play();
    for (let i = 0; i < 30; i += 1) slow.tick(1 / 30);
    for (let i = 0; i < 144; i += 1) fast.tick(1 / 144);
    different.tick(1);
    expect(slow.position).toBe(60);
    expect(fast.position).toBe(60);
    expect(fast.state).toBe(slow.state);
    expect(different.state).not.toBe(slow.state);
  });

  it('pauses, steps manually, and resets to the original seed', () => {
    const timeline = new Timeline(makeContinuous(), { dt: 0.1 });
    timeline.play();
    expect(timeline.tick(0.05)).toBe(0);
    timeline.pause();
    expect(timeline.tick(1)).toBe(0);
    timeline.stepForward();
    const first = timeline.state;
    expect(first).toBeCloseTo(0.06011037519201636);
    timeline.stepBack();
    expect(timeline.state).toBe(0);
    timeline.stepForward();
    expect(timeline.state).toBe(first);
    timeline.reset();
    expect(timeline.position).toBe(0);
    expect(timeline.isPlaying).toBe(false);
    timeline.stepForward();
    expect(timeline.state).toBe(first);
  });

  it('keeps playback after invalid edits and starts a new history for valid edits', () => {
    const timeline = new Timeline(makeContinuous(), { dt: 0.1 });
    timeline.seek(2);
    const beforeEdit = timeline.state;
    timeline.play();
    expect(timeline.tick(0.05)).toBe(0);
    expect(timeline.setParameters({ gain: 0 })).toEqual({
      ok: false, issues: [{ path: ['gain'], message: expect.any(String) }],
    });
    expect(timeline.state).toBe(beforeEdit);
    expect(timeline.firstStep).toBe(0);
    expect(timeline.tick(0.05)).toBe(1);
    const newBaseline = timeline.state;
    expect(timeline.setParameters({ gain: 2 })).toEqual({ ok: true });
    expect(timeline.firstStep).toBe(3);
    timeline.stepForward();
    const updated = timeline.state;
    timeline.seek(3);
    expect(timeline.state).toBe(newBaseline);
    timeline.stepForward();
    expect(timeline.state).toBe(updated);
    expect(() => timeline.seek(2)).toThrow(RangeError);
    timeline.reset();
    timeline.stepForward();
    expect(timeline.firstStep).toBe(0);
    expect(timeline.state).toBeCloseTo(0.12022075038403272);
  });

  it('seeks, replays at another speed, stops at the final tick, and disposes once', () => {
    const model = makeContinuous();
    const timeline = new Timeline(model, { dt: 0.25, lastStep: 4 });
    timeline.seek(4);
    const final = timeline.state;
    timeline.seek(1);
    expect(timeline.state).toBeCloseTo(0.1502759379800409);
    timeline.setSpeed(2);
    timeline.replay();
    expect(timeline.position).toBe(0);
    expect(timeline.tick(0.125)).toBe(1);
    expect(timeline.tick(1)).toBe(3);
    expect(timeline.position).toBe(4);
    expect(timeline.state).toBe(final);
    expect(timeline.isPlaying).toBe(false);
    timeline.dispose();
    timeline.dispose();
    expect(model.dispose).toHaveBeenCalledTimes(1);
  });

  it('uses absolute steps for a step-based model', () => {
    let position = 0;
    const model: StepBasedModel<null, string, number> = {
      kind: 'step-based',
      get state() { return `frame ${position}`; },
      init: () => { position = 0; },
      reset: () => { position = 0; },
      setParameters: () => ({ ok: true }),
      stepTo: vi.fn((step) => {
        expect(step).toBeGreaterThan(position);
        position = step;
      }),
      snapshot: () => position,
      restore: (step) => { position = step; },
      dispose: () => {},
    };
    model.init(null);
    const timeline = new Timeline(model, { lastStep: 4 });
    timeline.seek(3);
    expect(model.stepTo).toHaveBeenCalledExactlyOnceWith(3);
    timeline.stepBack();
    expect(timeline.state).toBe('frame 2');
    timeline.play();
    expect(timeline.tick(2)).toBe(2);
    expect(timeline.state).toBe('frame 4');
  });
});
