// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import CircuitView from './index';

it('rewires the circuit, updates readings and releases motion listeners', () => {
  const removeEventListener = vi.fn();
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener }));
  try {
    const parameters = { voltage: 6, parallel: false, third: false, r1: 100, r2: 200, r3: 300 };
    const props = { locale: 'en', stepId: 'series', parameters, onParametersChange: vi.fn() } as const;
    const view = render(<CircuitView {...props} />);
    view.getByText(/^Equivalent resistance: 300 Ω · Total current: 20 mA/);
    view.getByText('4 V');
    fireEvent.change(view.getByRole('slider', { name: /R2/ }), { target: { value: '100' } });
    expect(props.onParametersChange).toHaveBeenCalledWith({ r2: 100 });
    expect(view.getAllByText('● R1')).toHaveLength(2);
    view.rerender(<CircuitView {...props} parameters={{ ...parameters, parallel: true }} />);
    view.getByText(/^Equivalent resistance: 66\.667 Ω · Total current: 90 mA/);
    view.getByText('60 mA');
    expect(view.getByRole('img').querySelectorAll('circle')).toHaveLength(4);
    view.rerender(<CircuitView {...props} locale="vi"
      parameters={{ ...parameters, parallel: true, third: true, voltage: 12, r3: 400 }} />);
    view.getByText(/^Điện trở tương đương: .*Dòng tổng: 210 mA/);
    expect(view.getAllByRole('row')).toHaveLength(4);
    expect(view.container.querySelector('animate')).toBeNull();
    view.unmount();
    expect(removeEventListener).toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
