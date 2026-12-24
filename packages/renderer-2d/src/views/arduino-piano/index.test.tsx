// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { defaults } from '@htw/simulation-engine/models/arduino-piano';
import View from './index';

afterEach(cleanup);
it('links controls to the sketch and highlighted line', () => {
  const props = { locale: 'en', stepId: 'wire', onParametersChange: vi.fn() } as const;
  const v = render(<View {...props} parameters={defaults}/>);
  const key = v.getByRole('button', { name: /La.*D7/ });
  fireEvent.keyDown(key, { key: ' ' });
  v.getByText(/D7 LOW · D10 · 440 Hz/);
  expect(v.getByRole('log').textContent).toBe('La');
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('tone(');
  fireEvent.keyUp(key, { key: ' ' });
  v.getByText(/D2–D9 HIGH/);
});
