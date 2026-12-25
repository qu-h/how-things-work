// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import View from './index';

it('navigates load-balancing locally and follows later shell selections in both languages', () => {
  const view = (stepId: string, locale: 'vi' | 'en' = 'en') =>
    <View locale={locale} stepId={stepId} parameters={{}} onParametersChange={() => {}} />;
  const ui = render(view('front'));
  expect(ui.getByRole('heading').textContent).toContain("Add a load balancer");
  fireEvent.click(ui.getByRole('button', { name: 'Next step' }));
  expect(ui.getByRole('heading').textContent).toContain("Rotate through A, B, C");
  ui.rerender(view('hotspot', 'vi'));
  expect(ui.getByRole('heading').textContent).toContain("Mọi yêu cầu đều đến B");
  expect(ui.getByRole('slider').getAttribute('min')).toBe('0');
  ui.unmount();
});
