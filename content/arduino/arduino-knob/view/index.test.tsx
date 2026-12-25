// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import View from './index';

afterEach(cleanup);

it('reports direct edits and mirrors shell changes into PWM and serial output', () => {
  const props = { locale: 'en', stepId: 'pwm', onParametersChange: vi.fn() } as const;
  const v = render(<View {...props} parameters={{ pot: 620, color: 'red' }}/>);
  fireEvent.change(v.getByRole('slider'), { target: { value: '511' } });
  expect(props.onParametersChange).toHaveBeenCalledWith({ pot: 511 });
  v.rerender(<View {...props} parameters={{ pot: 511, color: 'green' }}/>);
  v.getByText(/ADC 511 → D9 PWM 127/);
  fireEvent.click(v.getByRole('button', { name: 'Forward 50 ms' }));
  expect(v.getByRole('log').textContent).toBe('511\n511');
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('println');
});
