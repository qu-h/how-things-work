// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import View from './index';

it('navigates sessions-cookies locally and follows later shell selections in both languages', () => {
  const view = (stepId: string, locale: 'vi' | 'en' = 'en') =>
    <View locale={locale} stepId={stepId} parameters={{}} onParametersChange={() => {}} />;
  const ui = render(view('random'));
  expect(ui.getByRole('heading').textContent).toContain('Unpredictable IDs');
  fireEvent.click(ui.getByRole('button', { name: 'Next step' }));
  expect(ui.getByRole('heading').textContent).toContain('HTTPS only');
  expect(ui.container.textContent).toContain('Send session credential');
  ui.rerender(view('login', 'vi'));
  expect(ui.getByRole('heading').textContent).toContain('Ngân hàng nhận ra Alice');
  expect(ui.getByRole('slider').getAttribute('min')).toBe('0');
  ui.unmount();
});
