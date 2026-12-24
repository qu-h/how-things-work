// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import ObserverView from './index';

it('updates edges, deliveries and history across shell changes without animation', () => {
  const props = (value: number, locale: 'en' | 'vi' = 'en') =>
    <ObserverView locale={locale} parameters={{ value }} stepId="notify" onParametersChange={vi.fn()} />;
  const { rerender, unmount, container } = render(props(10));
  const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
  click('Subscribe A');
  click('Subscribe B');
  click('Notify');
  expect(container.querySelectorAll('path')).toHaveLength(2);
  click('Unsubscribe A');
  expect(container.querySelectorAll('path')).toHaveLength(1);
  rerender(props(42));
  expect(screen.getByRole('status').textContent).toContain('A: 10 · B: 10');
  click('Notify');
  expect(screen.getByRole('status').textContent).toContain('A: 10 · B: 42');
  click('Subscribe A');
  click('Notify');
  expect(screen.getByRole('log').textContent).toContain('#3 · Notify (42) → B → A');
  rerender(props(42, 'vi'));
  click('Đặt lại');
  click('Gửi thông báo');
  expect(screen.getByRole('log').textContent).toContain('Không có người nhận');
  expect(container.querySelector('animate')).toBeNull();
  unmount();
});
