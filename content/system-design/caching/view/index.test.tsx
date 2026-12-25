// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import View from './index';

it('navigates caching locally and follows later shell selections in both languages', () => {
  const view = (stepId: string, locale: 'vi' | 'en' = 'en') =>
    <View locale={locale} stepId={stepId} parameters={{}} onParametersChange={() => {}} />;
  const ui = render(view('aside'));
  expect(ui.getByRole('heading').textContent).toContain('Add a cache');
  fireEvent.click(ui.getByRole('button', { name: 'Next step' }));
  expect(ui.getByRole('heading').textContent).toContain('Count hits');
  expect(ui.container.textContent).toContain('↑ 15 better');
  ui.rerender(view('direct', 'vi'));
  expect(ui.getByRole('heading').textContent).toContain('Mỗi lượt xem đều đọc kho dữ liệu');
  expect(ui.getByRole('slider').getAttribute('min')).toBe('0');
  ui.unmount();
});
