// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { defaults } from '@htw/simulation-engine/models/arduino-light';
import View from './index';

afterEach(cleanup);

it('requests a shell edit, reflects it and steps the sketch', () => {
  const props = { locale: 'en', stepId: 'wire', onParametersChange: vi.fn() } as const;
  const v = render(<View {...props} parameters={{ ...defaults }}/>);
  v.getByText('10000 Ω');
  v.getByText('220 Ω');
  fireEvent.click(v.getByRole('button', { name: 'Toggle lamp' }));
  expect(props.onParametersChange).toHaveBeenCalledWith({ lamp: false });
  v.rerender(<View {...props} parameters={{ ...defaults, lamp: false }}/>);
  v.getByText(/D9 HIGH/);
  fireEvent.click(v.getByRole('button', { name: 'Forward 50 ms' }));
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('delay(');
  fireEvent.click(v.getByRole('button', { name: 'Back 50 ms' }));
  expect(v.getByRole('log').textContent).toBe('10');
});
