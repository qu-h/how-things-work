// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Breadboard, CodePanel, SerialMonitor, UnoBoardSvg } from './index';

afterEach(cleanup);
it('displays code as inert text and preserves serial line order', () => {
  const v = render(<><CodePanel code={'one\n<script>two</script>'} line={2}/>
    <SerialMonitor lines={['a','b']} label="Serial"/></>);
  expect(v.container.querySelector('script')).toBeNull();
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('<script>');
  expect(v.getByRole('log').textContent).toBe('a\nb');
});
it('labels PWM pins and wiring diagrams', () => {
  const v = render(<><UnoBoardSvg led/>
    {(['LED','button','pot','buzzer','servo','LDR','sensor'] as const).map(part =>
      <Breadboard key={part} part={part} pin="A0" label={part}/>)}</>);
  expect(v.getAllByText(/^~\d/)).toHaveLength(6);
  expect(v.getAllByRole('img')).toHaveLength(8);
  v.getByText('A5');
});
