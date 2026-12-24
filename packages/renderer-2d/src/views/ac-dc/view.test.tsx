// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import View from './index';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('mirrors shell selections and supports manual interaction under reduced motion', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  const onParametersChange = vi.fn();
  const props = { locale: 'en', stepId: 'first', onParametersChange } as const;
  const view = render(<View {...props} parameters={{ mode: 'ac', freq: 'half' }} />);
  expect(view.container.querySelector('animate')).toBeNull();
  fireEvent.click(view.getByRole('button', { name: 'Switch source' }));
  expect(onParametersChange).toHaveBeenCalledWith({ mode: 'dc' });
  fireEvent.click(view.getByRole('button', { name: 'Forward one step' }));
  expect(view.container.querySelector('strong')?.textContent).toContain('0.05 s');
  view.rerender(<View {...props} locale="vi" parameters={{ mode: 'dc', freq: 'ten' }} />);
  expect(view.container.querySelector('strong')?.textContent).toContain('Một chiều · 0 s · 3 V');
});
