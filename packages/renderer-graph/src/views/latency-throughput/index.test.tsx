// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import View from './index';

it('advances locally and follows a Vietnamese shell jump', () => {
  const view = (stepId: string, locale: 'vi' | 'en') =>
    <View locale={locale} stepId={stepId} parameters={{}} onParametersChange={() => {}} />;
  const ui = render(view('light', 'en'));
  expect(ui.getByRole('heading').textContent).toContain("One trip or many?");
  fireEvent.click(ui.getByRole('button', { name: 'Next step' }));
  expect(ui.getByRole('heading').textContent).toContain("Waiting begins");
  ui.rerender(view('recap', 'vi'));
  expect(ui.getByRole('heading').textContent).toContain("Giữ công suất dự phòng");
  ui.unmount();
});
