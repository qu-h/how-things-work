import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { StepBasedModel } from '@htw/simulation-engine';
import { Battery, Capacitor, Lamp, MeterLabel, Resistor, Stage, Switch, Wire, useAnimationFrame, useSimulation } from '../index';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function mockFrames() {
  let next = 0;
  const pending = new Map<number, FrameRequestCallback>();
  const cancel = vi.fn((handle: number) => { pending.delete(handle); });
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const handle = ++next;
    pending.set(handle, callback);
    return handle;
  });
  vi.stubGlobal('cancelAnimationFrame', cancel);
  return {
    pending,
    cancel,
    fire(timestamp: number) {
      const callbacks = [...pending.values()];
      pending.clear();
      act(() => { for (const callback of callbacks) callback(timestamp); });
    },
  };
}

function mockMotionPreference(initiallyReduced: boolean) {
  const events = new EventTarget();
  const media = {
    matches: initiallyReduced,
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
  };
  vi.stubGlobal('matchMedia', () => media);
  return (reduced: boolean) => {
    media.matches = reduced;
    act(() => { events.dispatchEvent(new Event('change')); });
  };
}

describe('useAnimationFrame', () => {
  it('uses elapsed seconds, updates its callback, and cancels the pending frame on unmount', () => {
    const frames = mockFrames();
    mockMotionPreference(false);
    const first = vi.fn();
    const latest = vi.fn();
    const { rerender, unmount } = renderHook(({ callback }) => useAnimationFrame(callback), {
      initialProps: { callback: first },
    });

    frames.fire(150);
    expect(first).toHaveBeenCalledExactlyOnceWith(0, 150);
    rerender({ callback: latest });
    frames.fire(175);
    expect(latest).toHaveBeenCalledExactlyOnceWith(0.025, 175);
    const pendingHandle = [...frames.pending.keys()][0];
    unmount();
    expect(frames.cancel).toHaveBeenCalledWith(pendingHandle);
    expect(frames.pending.size).toBe(0);
    frames.fire(200);
    expect(latest).toHaveBeenCalledTimes(1);
  });

  it('stops and restarts when reduced motion changes', () => {
    const frames = mockFrames();
    const setReduced = mockMotionPreference(true);
    const callback = vi.fn();
    renderHook(() => useAnimationFrame(callback));
    expect(frames.pending.size).toBe(0);
    setReduced(false);
    frames.fire(200);
    setReduced(true);
    expect(frames.pending.size).toBe(0);
    setReduced(false);
    frames.fire(600);
    expect(callback.mock.calls).toEqual([[0, 200], [0, 600]]);
  });
});

describe('useSimulation', () => {
  it('publishes model updates and disposes each instance under StrictMode', () => {
    const frames = mockFrames();
    mockMotionPreference(true);
    const disposals: Array<ReturnType<typeof vi.fn>> = [];
    const createModel = (): StepBasedModel<number, number, number> => {
      let value = 0;
      const dispose = vi.fn();
      disposals.push(dispose);
      return {
        kind: 'step-based',
        get state() { return value; },
        init: (initial) => { value = initial; },
        reset: () => { value = 0; },
        setParameters: () => ({ ok: true }),
        stepTo: (position) => { value = 2 * position; },
        snapshot: () => value,
        restore: (snapshot) => { value = snapshot; },
        dispose,
      };
    };
    const { result, unmount } = renderHook(
      () => useSimulation(createModel, { dt: 0.1, lastStep: 2 }),
      { wrapper: StrictMode },
    );

    expect(result.current?.state).toBe(0);
    act(() => result.current?.stepForward());
    expect(result.current?.state).toBe(2);
    expect(result.current?.position).toBe(1);
    act(() => result.current?.play());
    frames.fire(1_000);
    frames.fire(1_100);
    expect(result.current?.state).toBe(4);
    expect(result.current?.isPlaying).toBe(false);
    act(() => result.current?.replay());
    expect(result.current?.state).toBe(0);
    expect(frames.pending.size).toBe(1);
    unmount();
    expect(frames.pending.size).toBe(0);
    expect(disposals).toHaveLength(2);
    for (const dispose of disposals) expect(dispose).toHaveBeenCalledTimes(1);
  });
});

describe('SVG circuit', () => {
  it('provides an accessible diagram, transforms the viewBox, and reduces decorative motion', () => {
    const setReduced = mockMotionPreference(false);
    render(
      <Stage
        viewBox={[0, 0, 200, 100]}
        title="Circuit"
        description="A battery powers a lamp through a closed switch."
        viewport={{ zoom: 2, panX: 5, panY: -5 }}
      >
        <Battery x={40} y={30} />
        <Resistor x={100} y={30} />
        <Switch x={160} y={30} closed />
        <Lamp x={160} y={70} lit />
        <Capacitor x={100} y={70} />
        <Wire d="M0 0H20" flowSpeed={-36} />
        <MeterLabel x={40} y={70} value={50} unit="mA" />
      </Stage>,
    );

    const svg = screen.getByRole('img', {
      name: 'Circuit',
      description: 'A battery powers a lamp through a closed switch.',
    });
    expect(svg.getAttribute('viewBox')).toBe('55 20 100 50');
    expect(screen.getByText('50 mA')).toBeTruthy();
    expect(svg.querySelector('animate')?.getAttribute('dur')).toBe('0.5s');
    expect(svg.querySelector('animate')?.getAttribute('to')).toBe('18');
    setReduced(true);
    expect(svg.querySelector('animate')).toBeNull();
    expect(svg.querySelector('[stroke-dasharray="6 12"]')).toBeTruthy();
  });
});
