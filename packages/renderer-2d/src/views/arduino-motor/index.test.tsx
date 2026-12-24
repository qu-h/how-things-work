// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { defaults } from '@htw/simulation-engine/models/arduino-motor';
import View from './index';

afterEach(cleanup);
it('links controls to the sketch and highlighted line', () => {
  const props = { locale: 'en', stepId: 'wire', onParametersChange: vi.fn() } as const;
  const v = render(<View {...props} parameters={defaults}/>);
  v.rerender(<View {...props} parameters={{ top: 50, step: 25 }}/>);
  fireEvent.click(v.getByRole('button', { name: 'Forward 50 ms' }));
  v.getByText(/PWM 25\/255/);
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('delay(40)');
});
