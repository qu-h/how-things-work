// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import ExtractView from './index';

it('tracks shell navigation, including a backward step after changing the input', () => {
  const props = { locale: 'en', parameters: { total: 49 }, onParametersChange: vi.fn() } as const;
  const view = render(<ExtractView {...props} stepId="select" />);
  view.getByText('before(49) = 54 · after(49) = 54');
  view.rerender(<ExtractView {...props} stepId="extract" />);
  view.getByText(/Move both lines/);
  expect(view.getByText('return fee;').style.background).toContain('--tint');
  view.rerender(<ExtractView {...props} stepId="replace" />);
  expect(view.getByText('const fee = shipping(total);').style.background).toContain('--tint');
  view.rerender(<ExtractView {...props} stepId="verify" parameters={{ total: 50 }} />);
  view.getByText('before(50) = 50 · after(50) = 50');
  view.getByText('Shipping fee = 0');
  view.rerender(<ExtractView {...props} stepId="select" locale="vi" parameters={{ total: 50 }} />);
  view.getByText(/Chọn hai dòng/);
  view.getByText('Phí giao hàng = 0');
  view.unmount();
  expect(view.container.childElementCount).toBe(0);
});
