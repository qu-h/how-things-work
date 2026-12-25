// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import DnsView from './index';

it('changes the sequence, steps, expires and resets in both languages', () => {
  const view = (warm: boolean, age: number, locale: 'en' | 'vi' = 'en') =>
    <DnsView parameters={{ warm, age }} locale={locale} stepId="experiment" onParametersChange={() => {}} />;
  const { rerender, unmount } = render(view(false, 4));
  const status = () => screen.getByRole('status').textContent;
  expect(screen.getAllByRole('listitem')).toHaveLength(8);
  fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
  expect(status()).toContain('Recursive resolver → Root');
  fireEvent.change(screen.getByRole('slider'), { target: { value: '7' } });
  expect(status()).toContain('Recursive resolver → Stub resolver · 192.0.2.7');
  expect(status()).toContain('Remaining TTL · 5 s');
  fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
  expect(status()).toContain('Remaining TTL · 4 s');
  rerender(view(true, 4));
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  expect(status()).toContain('Cache hit');
  expect(status()).toContain('Remaining TTL · 1 s');
  fireEvent.change(screen.getByRole('slider'), { target: { value: '2' } });
  expect(status()).toContain('Expired.');
  fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
  expect(status()).toContain('Stub resolver → Recursive resolver');
  rerender(view(true, 5, 'vi'));
  expect(status()).toContain('Bản ghi đã hết hạn');
  expect(screen.getAllByRole('listitem')).toHaveLength(8);
  fireEvent.click(screen.getByRole('button', { name: 'Bước tiếp theo' }));
  expect(status()).toContain('Bộ phân giải đệ quy → Máy chủ gốc');
  unmount();
});
