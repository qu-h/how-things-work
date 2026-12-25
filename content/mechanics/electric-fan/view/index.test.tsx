// @vitest-environment jsdom
import { fireEvent, render, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { defaults } from '../model';
import ElectricFan from './index';
import { focuses, parts, stepFocus, views } from './parts';

it('switches views and explains parts without WebGL', () => {
  vi.stubGlobal('WebGL2RenderingContext', undefined);
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  const { speed, oscillate, capacitor } = defaults;
  const props = { locale: 'en', parameters: { speed, oscillate, capacitor }, onParametersChange: vi.fn() } as const;
  const view = render(<ElectricFan {...props} stepId="overview" />);
  try {
    const forward = view.getByRole('button', { name: 'Forward one step' });
    for (let i = 0; i < 5; i++) fireEvent.click(forward);
    expect(view.getByText(/^Rotor/).textContent).not.toContain('Rotor 0 ');
    fireEvent.click(view.getByRole('button', { name: 'Motor' }));
    view.getByText(/^Field 1,500 .* slowed 100×$/);
    view.getByRole('img', { name: 'Main and auxiliary winding currents' });
    const list = within(view.getByRole('group', { name: 'Parts' }));
    fireEvent.click(list.getByRole('button', { name: 'Rotor and shaft' }));
    view.getByText(parts.rotor.role.en);
    // The next lesson step takes over again.
    view.rerender(<ElectricFan {...props} stepId="swing" locale="vi" />);
    expect(view.getByRole('button', { name: 'Bộ lắc' }).getAttribute('aria-pressed')).toBe('true');
    expect(view.queryByText(parts.rotor.role.en)).toBeNull();
  } finally {
    view.unmount();
    vi.unstubAllGlobals();
  }
});

it('reaches every view from the lesson steps and lists only visible parts', () => {
  expect(Object.values(stepFocus)).toEqual([...focuses]);
  for (const { parts: listed, fade } of Object.values(views)) {
    for (const id of listed) expect(fade[id] ?? 1, id).toBeGreaterThan(0.3);
  }
});
