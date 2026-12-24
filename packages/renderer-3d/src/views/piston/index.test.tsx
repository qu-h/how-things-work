// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { defaults } from '@htw/simulation-engine/models/piston';
import Piston from './index';

it('retains stepping, seek, parameter changes and cleanup without WebGL', () => {
  vi.stubGlobal('WebGL2RenderingContext', undefined);
  vi.stubGlobal('requestAnimationFrame', vi.fn(() => 42));
  const cancel = vi.fn();
  vi.stubGlobal('cancelAnimationFrame', cancel);
  const props = { locale: 'en', parameters: defaults, stepId: 'intro', onParametersChange: vi.fn() } as const;
  const view = render(<Piston {...props} />);
  try {
    expect(view.getByRole('img').tagName).toBe('svg');
    view.getByText('0° · x = 130.00 mm');
    fireEvent.click(view.getByText('90°'));
    view.getByText('90° · x = 95.39 mm');
    fireEvent.click(view.getByRole('button', { name: 'Forward 1°' }));
    view.getByText(/^91° ·/);
    fireEvent.click(view.getByText('180°'));
    view.getByText('180° · x = 70.00 mm');
    view.rerender(<Piston {...props} locale="vi" parameters={{ ...defaults, radius: 40 }} />);
    view.getByText('0° · x = 140,00 mm');
    fireEvent.click(view.getByRole('button', { name: 'Phát' }));
  } finally {
    view.unmount();
    vi.unstubAllGlobals();
  }
  expect(cancel).toHaveBeenCalledWith(42);
});
