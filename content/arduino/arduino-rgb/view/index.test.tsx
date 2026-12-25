// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import View from './index';

afterEach(cleanup);

it('applies presets through the shell and highlights the wait', () => {
  const props = { locale: 'vi', stepId: 'mix', onParametersChange: vi.fn() } as const;
  const v = render(<View {...props} parameters={{ r: 170, g: 0, b: 255 }}/>);
  const yellow = { r: 255, g: 255, b: 0 };
  fireEvent.click(v.getByRole('button', { name: 'Vàng' }));
  expect(props.onParametersChange).toHaveBeenCalledWith(yellow);
  v.rerender(<View {...props} parameters={yellow}/>);
  v.getByText(/#ffff00/);
  v.getByText(/analogWrite\(BLUE, 0\)/);
  fireEvent.click(v.getByRole('button', { name: 'Tiến 50 ms' }));
  expect(v.container.querySelector('[aria-current]')?.textContent).toContain('delay(100)');
  fireEvent.change(v.getByLabelText('Chọn màu'), { target: { value: '#010203' } });
  expect(props.onParametersChange).toHaveBeenLastCalledWith({ r: 1, g: 2, b: 3 });
});
