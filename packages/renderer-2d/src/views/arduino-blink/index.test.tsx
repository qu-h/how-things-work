// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import View from './index';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('suppresses rapid flashing during playback and restores inspection on pause', () => {
  vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  const v = render(<View locale="en" stepId="wire" onParametersChange={vi.fn()}
    parameters={{ color: 'red', on: 50, off: 50, ohms: '220' }}/>);
  fireEvent.click(v.getByRole('button', { name: 'Run' }));
  v.getByText(/Flashing hidden/);
  expect(v.container.querySelector('[aria-current]')).toBeNull();
  fireEvent.click(v.getByRole('button', { name: 'Pause' }));
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('HIGH');
});

it('mirrors shell edits into code, wiring and current', () => {
  const props = { locale: 'en', stepId: 'timing', onParametersChange: vi.fn() } as const;
  const p = { on: 500, off: 500, color: 'red', ohms: '220' };
  const v = render(<View {...props} parameters={p}/>);
  v.getByText(/13.64 mA/);
  v.rerender(<View {...props} parameters={{ ...p, on: 50, ohms: '1000' }}/>);
  v.getByText(/3 mA/);
  v.getByText(/delay\(50\)/);
  fireEvent.click(v.getByRole('button', { name: 'Forward 50 ms' }));
  v.getByText(/D13 LOW · LED 0 mA/);
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('LOW');
  fireEvent.click(v.getByRole('button', { name: 'Back 50 ms' }));
  v.getByText(/D13 HIGH · LED 3 mA/);
});
