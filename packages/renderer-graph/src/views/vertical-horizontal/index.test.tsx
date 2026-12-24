// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import View from './index';

it('navigates vertical-horizontal locally and follows later shell selections in both languages', () => {
  const view = (stepId: string, locale: 'vi' | 'en' = 'en') =>
    <View locale={locale} stepId={stepId} parameters={{}} onParametersChange={() => {}} />;
  const ui = render(view('surge'));
  expect(ui.getByRole('heading').textContent).toContain("The queue grows");
  fireEvent.click(ui.getByRole('button', { name: 'Next step' }));
  expect(ui.getByRole('heading').textContent).toContain("Give A more resources");
  ui.rerender(view('single', 'vi'));
  expect(ui.getByRole('heading').textContent).toContain("Một máy phục vụ cả ứng dụng");
  expect(ui.getByRole('slider').getAttribute('min')).toBe('0');
  ui.unmount();
});
