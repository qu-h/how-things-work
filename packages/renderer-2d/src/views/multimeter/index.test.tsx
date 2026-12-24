// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import LessonView from './index';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
it('requests a change and displays the shell result in Vietnamese', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  const onParametersChange = vi.fn();
  const props = { stepId: 'loop', onParametersChange };
  const parameters = { test: 'vbulb' };
  const view = render(<LessonView {...props} locale="en" parameters={parameters} />);
  expect(view.container.querySelector('strong')?.textContent).toContain('1 V');
  fireEvent.click(view.getByRole('button'));
  expect(onParametersChange).toHaveBeenCalledWith({ test: 'current' });
  view.rerender(<LessonView {...props} locale="vi" parameters={{ ...parameters, ...{ test: 'current' } }} />);
  expect(view.container.querySelector('strong')?.textContent).toContain('0,1 A');
  expect(view.container.querySelector('animate')).toBeNull();
});
