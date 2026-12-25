// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import View from './index';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('starts D2, pauses to inspect the move and resets to idle', () => {
  vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  const v = render(<View locale="en" parameters={{ speed: 24, accel: 1200, turns: 0, dir: 'ccw' }}
    stepId="drive" onParametersChange={vi.fn()}/>);
  const spin = v.getByRole('button', { name: /Spin/ });
  spin.focus();
  expect(document.activeElement).toBe(spin);
  fireEvent.click(spin);
  v.getByText(/0\/1280 steps/);
  fireEvent.click(v.getByRole('button', { name: 'Pause' }));
  fireEvent.click(v.getByRole('button', { name: 'Forward 50 ms' }));
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('wheel.move(-');
  fireEvent.click(v.getByRole('button', { name: 'Reset' }));
  v.getByText(/0\/0 steps/);
});
