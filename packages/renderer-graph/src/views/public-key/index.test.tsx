// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import PublicKeyView from './index';

it('shows the observer, resets on shell edits and distinguishes wrong keys', () => {
  const view = (signing: boolean, wrongKey: boolean) => (
    <PublicKeyView parameters={{ signing, 'wrong-key': wrongKey }} locale="en" stepId="experiment"
      onParametersChange={() => {}} />
  );
  const { rerender, unmount } = render(view(false, false));
  const seek = (value: string) => fireEvent.change(screen.getByRole('slider'), { target: { value } });
  const status = () => screen.getByRole('status').textContent;
  seek('2');
  expect(status()).toContain('only ciphertext');
  fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
  expect(status()).toContain('Decrypted 9:00');
  rerender(view(true, false));
  expect(status()).toContain('No message yet');
  seek('3');
  expect(status()).toContain('Can read 9:00');
  expect(status()).toContain('Valid signature');
  rerender(view(true, true));
  seek('3');
  expect(status()).toContain('Wrong key');
  unmount();
});
