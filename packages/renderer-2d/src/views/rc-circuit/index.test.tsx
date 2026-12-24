// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import RcView from './index';

it('seeks, steps and restarts trials when R, C or mode changes', () => {
  const parameters = { resistance: 5, capacitance: 200, discharge: false };
  const props = { parameters, locale: 'en', stepId: 'charge', onParametersChange: vi.fn() } as const;
  const cancel = vi.fn();
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  vi.stubGlobal('requestAnimationFrame', vi.fn(() => 42));
  vi.stubGlobal('cancelAnimationFrame', cancel);
  const view = render(<RcView {...props} />);
  try {
    const click = (name: RegExp) => fireEvent.click(view.getByRole('button', { name }));
    click(/Go to τ/);
    view.getByText(/t = 1.00 s · Vc = 3.161 V/);
    click(/Disconnect/);
    expect(props.onParametersChange).toHaveBeenCalledWith({ discharge: true });
    click(/Forward/);
    view.getByText(/t = 1.01 s/);
    click(/Back/);
    view.getByText(/t = 1.00 s/);
    view.rerender(<RcView {...props} parameters={{ ...parameters, resistance: 10 }} />);
    view.getByText(/t = 0.00 s/);
    view.getByText(/τ = 2.0 s/);
    view.rerender(<RcView {...props} parameters={{ ...parameters, resistance: 10, capacitance: 400 }} />);
    view.getByText(/τ = 4.0 s/);
    view.rerender(<RcView {...props} parameters={{ ...parameters, capacitance: 400, discharge: true }} />);
    view.getByText(/Discharge · t = 0.00 s · Vc = 5.000 V/);
    click(/Go to τ/);
    view.getByText(/t = 2.00 s · Vc = 1.839 V/);
    view.getByText(/indicator · 36.8%/);
    click(/Reset/);
    click(/^Play$/);
    expect(view.getByRole('img').querySelectorAll('circle')).toHaveLength(1);
  } finally {
    view.unmount();
    vi.unstubAllGlobals();
  }
  expect(cancel).toHaveBeenCalledWith(42);
});
