// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import View from './index';

it('follows local navigation and a Vietnamese shell jump', () => {
  const view = (stepId: string, locale: 'vi' | 'en') =>
    <View locale={locale} stepId={stepId} parameters={{}} onParametersChange={() => {}} />;
  const ui = render(view('message', 'en'));
  expect(ui.getByRole('heading').textContent).toContain("A café request");
  fireEvent.click(ui.getByRole('button', { name: 'Next step' }));
  expect(ui.getByRole('heading').textContent).toContain("Four hops");
  ui.rerender(view('eve', 'vi'));
  expect(ui.getByRole('heading').textContent).toContain("Eve chỉ quan sát");
  ui.unmount();
});
