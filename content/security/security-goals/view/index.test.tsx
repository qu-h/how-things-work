// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import View from './index';

it('follows local navigation and a Vietnamese shell jump', () => {
  const view = (stepId: string, locale: 'vi' | 'en') =>
    <View locale={locale} stepId={stepId} parameters={{}} onParametersChange={() => {}} />;
  const ui = render(view('pay', 'en'));
  expect(ui.getByRole('heading').textContent).toContain("One payment");
  fireEvent.click(ui.getByRole('button', { name: 'Next step' }));
  expect(ui.getByRole('heading').textContent).toContain("Who can read it?");
  ui.rerender(view('alter', 'vi'));
  expect(ui.getByRole('heading').textContent).toContain("Số tiền không khớp");
  ui.unmount();
});
