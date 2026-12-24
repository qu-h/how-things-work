// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import View from './index';

afterEach(cleanup);
it('updates the reading through native controls and reset', () => {
  const v = render(<View locale="en" stepId="read" parameters={{}} onParametersChange={vi.fn()}/>);
  const button = v.getByRole('button', { name: 'Press hard for 200 ms' });
  button.focus();
  expect(document.activeElement).toBe(button);
  fireEvent.click(button);
  v.getByText(/Bell count 1/);
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('tone');
  fireEvent.click(v.getByRole('button', { name: 'Forward 50 ms' }));
  v.getByText(/A0 = 975/);
  fireEvent.click(v.getByRole('button', { name: 'Reset' }));
  expect(v.getByRole('log').textContent).toBe('');
  v.rerender(<View locale="vi" stepId="compare" parameters={{ weight: '100' }} onParametersChange={vi.fn()}/>);
  v.getByText(/A0 = 640/);
  expect(v.getByRole('log').textContent).toBe('640  5984 ohms');
});
