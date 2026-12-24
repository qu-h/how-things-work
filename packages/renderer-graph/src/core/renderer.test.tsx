// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { StepBasedModel } from '@htw/simulation-engine';
import { stepEdges } from './edges';
import { GraphRenderer, SequenceDiagram, StepTimeline, useStepTimeline } from '../index';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const participants = [{ id: 'a', label: 'Client' }, { id: 'b', label: 'Server' }];
const messages = [
  { from: 'a', to: 'b', step: 0, label: 'Request' },
  { from: 'b', to: 'a', step: 1, label: 'Response' },
];

it('moves the emphasized stroke between directed edges without mutating the source', () => {
  const edges = [
    { id: 'ask', source: 'a', target: 'b' },
    { id: 'reply', source: 'b', target: 'a' },
  ];
  const widths = (id: string) => stepEdges(edges, { text: id, activeEdges: [id] })
    .map(edge => edge.style?.strokeWidth);
  expect(widths('ask')).toEqual([4, 1.5]);
  expect(widths('reply')).toEqual([1.5, 4]);
  expect(edges[0]).not.toHaveProperty('style');
});

it('keeps the transcript and keyboard activation available without layout', () => {
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  const activate = vi.fn();
  const props = {
    label: 'Exchange',
    nodes: participants.map((p, x) => ({
      ...p, position: { x: x * 300, y: 0 }, kind: 'actor' as const, description: 'Endpoint',
    })),
    edges: [{ id: 'request', source: 'a', target: 'b' }],
    steps: [{ text: 'Client sends request', activeEdges: ['request'] }, { text: 'Server replies' }],
    onNodeActivate: activate,
  };
  const { container, rerender } = render(<GraphRenderer {...props} currentStep={0} />);
  const node = () => container.querySelector<HTMLElement>('[aria-label="Client"]')!;
  expect(node().tabIndex).toBe(0);
  expect(node().getAttribute('aria-description')).toBe('Endpoint');
  fireEvent.click(node());
  expect(activate).not.toHaveBeenCalled();
  expect(screen.getByRole('listitem', { current: 'step' }).textContent).toBe('Client sends request');
  rerender(<GraphRenderer {...props} mode="interactive" currentStep={1} />);
  expect(screen.getByRole('listitem', { current: 'step' }).textContent).toBe('Server replies');
  fireEvent.keyDown(node(), { key: 'Enter' });
  expect(activate).toHaveBeenCalledWith('a');
});

function factory(): StepBasedModel<number, number, number> {
  let state = 0;
  return {
    kind: 'step-based', get state() { return state; },
    init() {}, dispose() {}, reset() { state = 0; },
    snapshot() { return state; },
    restore(value) { state = value; },
    stepTo(value) { state = value; },
    setParameters() { return { ok: true }; },
  };
}

function Demo() {
  const session = useStepTimeline(factory, 1);
  return session && <>
    <SequenceDiagram label="Protocol" participants={participants} messages={messages}
      currentStep={session.state} />
    <StepTimeline session={session} locale="vi" />
    <button onClick={() => session.setParameters(2)}>Edit</button>
  </>;
}

it('updates SVG and text from model state, restores snapshots and respects the seek baseline', () => {
  const { container } = render(<Demo />);
  const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });
  const current = () => screen.getByRole('listitem', { current: 'step' }).textContent;
  const highlight = () => container.querySelector('svg rect')?.parentElement?.textContent;
  expect(button('Bước trước').disabled).toBe(true);
  expect(highlight()).toBe('Request');
  fireEvent.click(button('Bước tiếp theo'));
  expect(highlight()).toBe('Response');
  expect(current()).toBe('Server → Client — Response');
  expect(button('Bước tiếp theo').disabled).toBe(true);
  fireEvent.click(button('Bước trước'));
  expect(current()).toBe('Client → Server — Request');
  const slider = screen.getByRole<HTMLInputElement>('slider');
  fireEvent.change(slider, { target: { value: '1' } });
  expect(highlight()).toBe('Response');
  fireEvent.click(button('Edit'));
  expect(slider.min).toBe('1');
  expect(button('Bước trước').disabled).toBe(true);
  fireEvent.click(button('Đặt lại'));
  expect(slider.min).toBe('0');
  expect(highlight()).toBe('Request');
});
