// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import View from './index';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('steps the dial and requests a new range from the shell', () => {
  const change = vi.fn();
  const v = render(<View locale="en" parameters={{ from: 0, to: 5, wait: 10 }}
    stepId="sweep" onParametersChange={change}/>);
  fireEvent.click(v.getByRole('button', { name: 'Forward 50 ms' }));
  v.getByText(/· 5° ·/);
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('arm.write');
  fireEvent.click(v.getByRole('button', { name: /Sweep from/ }));
  expect(change).toHaveBeenCalledWith({ from: 30, to: 90 });
});
