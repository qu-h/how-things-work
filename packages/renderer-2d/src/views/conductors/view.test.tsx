// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import ConductorsView from './index';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('cycles from either control, mirrors the shell and respects reduced motion', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  const onParametersChange = vi.fn();
  const props = { locale: 'en', onParametersChange, stepId: 'graphite' } as const;
  const view = render(<ConductorsView {...props} parameters={{material:'graphite'}} />);
  view.getByText('Graphite · Dim lamp · 200 mA');
  expect(view.container.querySelector('animate')).toBeNull();
  fireEvent.click(view.getByRole('button', { name:'Next sample' }));
  expect(onParametersChange).toHaveBeenCalledWith({material:'wood'});
  view.rerender(<ConductorsView {...props} locale="vi" parameters={{material:'rubber'}} />);
  view.getByText('Cao su · Đèn tắt · 0,03 pA');
  fireEvent.click(view.container.querySelector('[data-part=sample]')!);
  expect(onParametersChange).toHaveBeenLastCalledWith({material:'copper'});
});
