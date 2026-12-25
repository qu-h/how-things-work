// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import View from './index';

it('advances locally and follows a Vietnamese shell jump', () => {
  const view = (stepId: string, locale: 'vi' | 'en') =>
    <View locale={locale} stepId={stepId} parameters={{}} onParametersChange={() => {}} />;
  const ui = render(view('start', 'en'));
  expect(ui.getByRole('heading').textContent).toContain("Press Enter");
  fireEvent.click(ui.getByRole('button', { name: 'Next step' }));
  expect(ui.getByRole('heading').textContent).toContain("Find the address");
  ui.rerender(view('recap', 'vi'));
  expect(ui.getByRole('heading').textContent).toContain("Đối chiếu ngân sách thời gian");
  ui.unmount();
});
