// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import View from './index';

afterEach(cleanup);
it('updates the reading through native controls and reset', () => {
  const v = render(<View locale="en" stepId="read" parameters={{}} onParametersChange={vi.fn()}/>);
  fireEvent.click(v.getByRole('button', { name: 'Water once' }));
  const forward = v.getByRole('button', { name: 'Forward 50 ms' });
  for (let i = 0; i < 10; i++) fireEvent.click(forward);
  expect(v.getByRole('log').textContent).toBe('50\n70');
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('Happy');
  fireEvent.click(v.getByRole('button', { name: 'Reset' }));
  expect(v.getByRole('log').textContent).toBe('50');
  v.rerender(<View locale="vi" stepId="compare" parameters={{ dry: 400, wet: 400 }} onParametersChange={vi.fn()}/>);
  v.getByText(/Chọn hai mốc khác nhau/);
  expect(v.getByRole('log').textContent).toBe('');
});
