// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { defaults } from '@htw/simulation-engine/models/arduino-heat';
import View from './index';

afterEach(cleanup);

it('requests a shell edit, reflects it and steps the sketch', () => {
  const props = { locale: 'en', stepId: 'wire', onParametersChange: vi.fn() } as const;
  const v = render(<View {...props} parameters={{ ...defaults }}/>);
  fireEvent.click(v.getByRole('button', { name: 'Toggle dryer' }));
  expect(props.onParametersChange).toHaveBeenCalledWith({ dryer: false });
  v.rerender(<View {...props} parameters={{ ...defaults, threshold: 24 }}/>);
  v.getByText(/PWM 255/);
  fireEvent.click(v.getByRole('button', { name: 'Forward 50 ms' }));
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('delay(');
  fireEvent.click(v.getByRole('button', { name: 'Back 50 ms' }));
  expect(v.getByRole('log').textContent).toBe('24.78');
});
