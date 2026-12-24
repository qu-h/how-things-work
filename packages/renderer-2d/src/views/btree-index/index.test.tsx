// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import BtreeView from './index';

const props = {
  locale: 'en', stepId: 'start', onParametersChange: vi.fn(),
  parameters: { order: 4, insertion: 85, query: 85 },
} as const;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('steps through both splits, retraces search and responds to all three sliders', () => {
  const view = render(<BtreeView {...props} />);
  const click = (name: string) => fireEvent.click(view.getByRole('button', { name }));
  click('Step forward');
  view.getByText(/Leaf overflow/);
  click('Step forward');
  view.getByText(/Split the leaf/);
  click('Step forward');
  view.getByText(/Split the overflowing branch/);
  click('Step back');
  view.getByText(/Split the leaf/);
  view.rerender(<BtreeView {...props} stepId="compare" />);
  view.getByText(/B\+ 4 \/ Full scan 10/);
  view.getByText(/\[50\] → \[70, 85\] → \[85, 90\]/);
  view.rerender(<BtreeView {...props} stepId="compare" parameters={{ ...props.parameters, query: 99 }} />);
  view.getByText(/Key absent/);
  view.rerender(<BtreeView {...props} stepId="compare" parameters={{ order: 4, insertion: 10, query: 99 }} />);
  view.getByText(/B\+ 6 \/ Full scan 9/);
  view.rerender(<BtreeView {...props} stepId="insert" parameters={{ ...props.parameters, order: 6 }} />);
  view.getByText(/fits in the leaf/);
  click('Reset');
  view.getByText(/Nine initial keys/);
});

it('describes the Vietnamese path and unsubscribes from reduced motion', () => {
  const removeEventListener = vi.fn();
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener }));
  const view = render(<BtreeView {...props} stepId="compare" locale="vi" />);
  expect(view.getByRole('img').querySelector('desc')?.textContent).toContain('[85, 90] đang chọn');
  expect(view.container.querySelector('animate')).toBeNull();
  view.unmount();
  expect(removeEventListener).toHaveBeenCalled();
});
