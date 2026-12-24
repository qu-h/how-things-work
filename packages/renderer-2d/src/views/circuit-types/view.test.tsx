// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import View from './index';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('mirrors shell selections and supports manual interaction under reduced motion', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  const onParametersChange = vi.fn();
  const props = { locale: 'en', stepId: 'first', onParametersChange } as const;
  const view = render(<View {...props} parameters={{ type: 'closed' }} />);
  expect(view.container.querySelector('animate')).toBeNull();
  fireEvent.click(view.getByRole('button', { name: 'Next circuit' }));
  expect(onParametersChange).toHaveBeenCalledWith({ type: 'open' });

  view.rerender(<View {...props} locale="vi" parameters={{ type: 'open' }} />);
  expect(view.container.querySelector('strong')?.textContent).toContain('Mạch hở · Dòng nguồn 0 mA');
});
