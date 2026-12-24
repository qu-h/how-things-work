// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import TlsView from './index';

it('steps across encryption boundaries and preserves seek range on overlay edits', () => {
  const view = (protection: boolean, compare: boolean, locale: 'vi' | 'en' = 'en') =>
    <TlsView parameters={{ protection, compare }} locale={locale} stepId="experiment"
      onParametersChange={() => {}} />;
  const { rerender, unmount } = render(view(true, false));
  const status = () => screen.getByRole('status').textContent;
  const seek = (value: string) => fireEvent.change(screen.getByRole('slider'), { target: { value } });
  seek('1');
  expect(status()).toContain('Cleartext');
  fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
  expect(status()).toContain('Encrypted with handshake keys');
  rerender(view(false, true));
  expect(status()).toContain('EncryptedExtensions');
  expect(status()).not.toContain('Encrypted with');
  expect(screen.getByText(/1 RTT .*2 RTT/)).toBeTruthy();
  expect(screen.getByRole('slider').getAttribute('min')).toBe('0');
  seek('7');
  fireEvent.click(screen.getByText('After the connection'));
  fireEvent.click(screen.getByText('Review signature verification'));
  expect(status()).toContain('CertificateVerify');
  screen.getByText(/If Mallory/);
  seek('7');
  rerender(view(true, false, 'vi'));
  expect(status()).toContain('Mã hóa bằng khóa ứng dụng');
  expect(screen.queryByRole('complementary')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Đặt lại' }));
  expect(status()).toContain('ClientHello');
  unmount();
});
