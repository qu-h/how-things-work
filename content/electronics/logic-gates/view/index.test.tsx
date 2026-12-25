// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import LogicGates from './index';

it('marks the active row, requests input changes and mirrors the shell including unary NOT', () => {
  const onParametersChange = vi.fn();
  const props = { locale: 'en', stepId: 'inputs', onParametersChange,
    parameters: { gate: 'and', a: false, b: false } } as const;
  const view = render(<LogicGates {...props} />);
  const current = () => view.container.querySelectorAll('tr[aria-current="true"]');
  expect(current()).toHaveLength(1);
  expect(current()[0]).toBe(view.getAllByRole('row')[1]);
  fireEvent.click(view.getAllByRole('button')[3]!);
  expect(onParametersChange).toHaveBeenCalledWith({ a: true, b: true });
  view.rerender(<LogicGates {...props} parameters={{ gate: 'and', a: true, b: true }} />);
  view.getByText('Y = 1');
  view.getByText(/LED on · 3 V/);
  fireEvent.click(view.getByText('Flip B'));
  expect(onParametersChange).toHaveBeenLastCalledWith({ b: false });
  expect(current()[0]).toBe(view.getAllByRole('row')[4]);
  view.rerender(<LogicGates {...props} locale="vi" parameters={{ gate: 'not', a: true, b: true }} />);
  view.getByText('Y = 0');
  view.getByText('Bảng chân trị');
  expect(view.getAllByRole('row')).toHaveLength(3);
  fireEvent.click(view.getByText('Chọn'));
  expect(onParametersChange).toHaveBeenLastCalledWith({ a: false });
  view.unmount();
});
