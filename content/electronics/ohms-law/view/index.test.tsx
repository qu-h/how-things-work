// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import OhmView from './index';

const props = {
  locale: 'en', stepId: 'intro', onParametersChange: vi.fn(),
  parameters: { voltage: 5, resistance: 100, closed: true },
} as const;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('updates both meters and wire flow from shell parameters', () => {
  const view = render(<OhmView {...props} />);
  view.getByText('I = 50 mA');
  view.getByText('P = 0.25 W');
  expect(view.container.querySelector('animate')).toBeTruthy();
  const parameters = { ...props.parameters, voltage: 10 };
  view.rerender(<OhmView {...props} parameters={parameters} />);
  view.getByText('I = 100 mA');
  view.getByText('P = 1 W');
  view.rerender(<OhmView {...props} parameters={{ ...parameters, resistance: 200 }} />);
  view.getByText('I = 50 mA');
  view.getByText('P = 0.5 W');
  view.rerender(<OhmView {...props} parameters={{ ...parameters, closed: false }} />);
  view.getByText('I = 0 mA');
  view.getByText('P = 0 W');
  expect(view.getByRole('img').querySelector('desc')?.textContent).toContain('Switch open');
  expect(view.container.querySelector('animate')).toBeNull();
});

it('keeps Vietnamese readings without motion and releases the listener', () => {
  const removeEventListener = vi.fn();
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener }));
  const view = render(<OhmView {...props} locale="vi" />);
  view.getByText('P = 0,25 W');
  expect(view.getByRole('meter').getAttribute('value')).toBe('0.05');
  expect(view.container.querySelector('animate')).toBeNull();
  view.unmount();
  expect(removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
});
