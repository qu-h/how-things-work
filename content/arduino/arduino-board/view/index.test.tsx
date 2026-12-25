// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import View from './index';

afterEach(cleanup);

it('explores pins and steps through the first write', () => {
  const v = render(<View locale="vi" stepId="run" parameters={{}} onParametersChange={vi.fn()}/>);
  fireEvent.click(v.getByRole('button', { name: 'A0–A5' }));
  v.getByText(/Sáu đầu vào/);
  fireEvent.click(v.getByRole('button', { name: 'Tiến 50 ms' }));
  v.getByText(/D13 HIGH · L sáng/);
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('digitalWrite');
  fireEvent.click(v.getByRole('button', { name: 'Đặt lại' }));
  v.getByText(/D13 LOW · L tắt/);
});
