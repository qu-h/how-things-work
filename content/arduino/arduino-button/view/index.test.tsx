// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import View from './index';

afterEach(cleanup);

it('holds with Space, releases, toggles again and clears history', () => {
  const v = render(<View locale="en" stepId="toggle" parameters={{ mode: 'toggle', color: 'blue' }}
    onParametersChange={vi.fn()}/>);
  const button = v.getByText('Hold D2');
  fireEvent.keyDown(button, { key: ' ' });
  v.getByText(/D2 HIGH · D13 HIGH/);
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('!previous');
  fireEvent.keyUp(button, { key: ' ' });
  v.getByText(/D2 LOW · D13 HIGH/);
  fireEvent.click(v.getByText('Press'));
  v.getByText(/D2 HIGH · D13 LOW/);
  fireEvent.click(v.getByRole('button', { name: 'Back 50 ms' }));
  v.getByText(/D2 LOW · D13 HIGH/);
  fireEvent.click(v.getByRole('button', { name: 'Back 50 ms' }));
  v.getByText(/D2 HIGH · D13 HIGH/);
  fireEvent.click(v.getByRole('button', { name: 'Reset' }));
  fireEvent.click(v.getByRole('button', { name: 'Forward 50 ms' }));
  v.getByText(/D2 LOW · D13 LOW/);
});
