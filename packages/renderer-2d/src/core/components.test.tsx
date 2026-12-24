// @vitest-environment jsdom
import { render, cleanup } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { Capacitor, MeterLabel, LED, Diode, Zener, Transistor, Potentiometer, Ground,
  Thermistor, LDR, OpAmp, CurveChart } from '../index';

afterEach(cleanup);
it('positions symbols, shows polarity and distinguishes transistor arrows', () => {
  const { container, getByText } = render(<svg>
    <LED glow={2} rotation={90} x={14} /><Diode /><Zener /><Capacitor polarised data-testid="cap" />
    <Transistor kind="npn" /><Transistor kind="pnp" /><Potentiometer /><LDR /><Thermistor />
    <OpAmp /><Ground /><MeterLabel value={3} unit="V" />
  </svg>);
  expect(container.querySelector('g')?.getAttribute('transform')).toBe('translate(14 0) rotate(90)');
  expect(container.querySelector('circle')?.getAttribute('opacity')).toBe('1');
  expect(container.querySelectorAll('[data-testid=cap] path')).toHaveLength(2);
  const arrows = container.querySelectorAll('path[fill="currentColor"]');
  expect(arrows[0]?.getAttribute('d')).not.toEqual(arrows[1]?.getAttribute('d'));
  getByText('3 V');
});
it('maps signed and constant traces onto finite axes', () => {
  const { container } = render(<svg>
    <CurveChart points={[[-1,-2],[0,0],[1,2]]} xLabel="V" yLabel="I" />
    <CurveChart points={[[0,0]]} xLabel="t" yLabel="V" />
  </svg>);
  expect(container.querySelector('polyline')?.getAttribute('points')).toBe('8,138 150,80 292,22');
  expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
});
