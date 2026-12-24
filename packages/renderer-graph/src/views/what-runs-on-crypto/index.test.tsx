// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import View from './index';

it('follows local navigation and a Vietnamese shell jump', () => {
  const view = (stepId: string, locale: 'vi' | 'en') =>
    <View locale={locale} stepId={stepId} parameters={{}} onParametersChange={() => {}} />;
  const ui = render(view('morning', 'en'));
  expect(ui.getByRole('heading').textContent).toContain("Checking a balance");
  fireEvent.click(ui.getByRole('button', { name: 'Next step' }));
  expect(ui.getByRole('heading').textContent).toContain("A city of messages");
  ui.rerender(view('layers', 'vi'));
  expect(ui.getByRole('heading').textContent).toContain("Năm lớp bảo vệ");
  ui.unmount();
});
