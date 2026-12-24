// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { defaults } from '@htw/simulation-engine/models/arduino-sensor';
import View from './index';

afterEach(cleanup);

it('requests a shell edit, reflects it and steps the sketch', () => {
  const props = { locale: 'en', stepId: 'wire', onParametersChange: vi.fn() } as const;
  const v = render(<View {...props} parameters={{ ...defaults }}/>);
  fireEvent.click(v.getByRole('button', { name: 'Swap obstacle' }));
  expect(props.onParametersChange).toHaveBeenCalledWith({ obstacle: 'box' });
  v.rerender(<View {...props} parameters={{ ...defaults, gap: 10, sweep: false }}/>);
  v.getByText(/580 µs/);
  fireEvent.click(v.getByRole('button', { name: 'Forward 50 ms' }));
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('delay(');
  fireEvent.click(v.getByRole('button', { name: 'Back 50 ms' }));
  expect(v.getByRole('log').textContent).toBe('10');
});
