// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import LessonView from './index';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('requests a change and displays the shell result in Vietnamese', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  const onParametersChange = vi.fn();
  const props = { stepId: 'loop', onParametersChange };
  const parameters = { wiring: 'loop', view: 'inside' };
  const view = render(<LessonView {...props} locale="en" parameters={parameters} />);
  expect(view.container.querySelector('strong')?.textContent).toContain('LED on');
  fireEvent.click(view.getByRole('button'));
  expect(onParametersChange).toHaveBeenCalledWith({ wiring: 'mistake' });
  view.rerender(<LessonView {...props} locale="vi" parameters={{ ...parameters, ...{ wiring: 'mistake' } }} />);
  expect(view.container.querySelector('strong')?.textContent).toContain('13,64 mA');
  expect(view.container.querySelector('animate')).toBeNull();
});
