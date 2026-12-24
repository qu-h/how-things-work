// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import ClosedLoopView from './index';

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function setup() {
  const onParametersChange = vi.fn();
  const props = { locale: 'en', stepId: 'close', onParametersChange } as const;
  const open = { voltage: 6, closed: false, cut: 'none' };
  const view = render(<ClosedLoopView {...props} parameters={open} />);
  const show = (patch: object, locale: 'vi' | 'en' = 'en') =>
    view.rerender(<ClosedLoopView {...props} locale={locale} parameters={{ ...open, ...patch }} />);
  return { view, show, onParametersChange };
}

it('shows current only in a closed loop and voltage only across a gap', () => {
  const { view, show } = setup();
  view.getByText('Open loop — lamp off', { selector: 'strong' });
  view.getByText('6 V', { selector: 'dd' });
  expect(view.container.querySelector('animate')).toBeNull();
  show({ closed: true });
  view.getByText('200 mA');
  expect(view.queryByText('Voltage across the gap')).toBeNull();
  expect(view.container.querySelector('animate')).not.toBeNull();
  show({ closed: false, cut: 'return' }, 'vi');
  view.getByText('Công tắc + Dây về');
  view.getByText(/Hai khe chia nhau 6 V/);
  expect(view.getAllByText('? V')).toHaveLength(2);
});

it('reports edits from the buttons and from the diagram', () => {
  const { view, show, onParametersChange } = setup();
  const part = (name: string) => view.container.querySelector(`[data-part="${name}"]`)!;
  fireEvent.click(view.getByRole('button', { name: 'Close the switch' }));
  expect(onParametersChange).toHaveBeenLastCalledWith({ closed: true });
  fireEvent.click(part('return'));
  expect(onParametersChange).toHaveBeenLastCalledWith({ cut: 'return' });
  show({ closed: true, cut: 'return' });
  fireEvent.click(view.getByRole('button', { name: 'Join return wire' }));
  expect(onParametersChange).toHaveBeenLastCalledWith({ cut: 'none' });
  fireEvent.click(part('supply'));
  expect(onParametersChange).toHaveBeenLastCalledWith({ cut: 'supply' });
  fireEvent.click(part('switch'));
  expect(onParametersChange).toHaveBeenLastCalledWith({ closed: false });
});
