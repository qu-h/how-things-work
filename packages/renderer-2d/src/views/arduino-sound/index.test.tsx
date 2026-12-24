// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { defaults } from '@htw/simulation-engine/models/arduino-sound';
import View from './index';

afterEach(cleanup);
it('links controls to the sketch and highlighted line', () => {
  const props = { locale: 'en', stepId: 'wire', onParametersChange: vi.fn() } as const;
  const v = render(<View {...props} parameters={defaults}/>);
  v.rerender(<View {...props} parameters={{ ...defaults, note: 80 }}/>);
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('80');
  const next = v.getByRole('button', { name: 'Forward 50 ms' });
  fireEvent.click(next);
  fireEvent.click(next);
  v.getByText(/D8 · 0 Hz/);
});
