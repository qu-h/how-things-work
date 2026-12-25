// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import LessonView from './index';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('requests a change and displays the shell result in Vietnamese', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  const onParametersChange = vi.fn();
  const props = { stepId: 'loop', onParametersChange };
  const parameters = { on: true, show: 'currents', r1: 100, r2: 220, r3: 220 };
  const view = render(<LessonView {...props} locale="en" parameters={parameters} />);
  expect(view.container.querySelector('strong')?.textContent).toContain('14.29 mA');
  fireEvent.click(view.getByRole('button'));
  expect(onParametersChange).toHaveBeenCalledWith({ on: false });
  view.rerender(<LessonView {...props} locale="vi" parameters={{ ...parameters, ...{ on: false } }} />);
  expect(view.container.querySelector('strong')?.textContent).toContain('0 mA');
  expect(view.container.querySelector('animate')).toBeNull();
});
