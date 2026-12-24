export const LED_VF = { red: 1.8, orange: 2, yellow: 2.1, green: 2.2, blue: 3.2, white: 3.3 } as const;
type Junction = { series?: number; forward?: number };
export type CircuitElement = { id: string; a: string; b: string } & (
  | { kind: 'resistor'; ohms: number }
  | { kind: 'voltage'; volts: number }
  | { kind: 'current'; amps: number }
  | { kind: 'switch'; closed: boolean }
  | { kind: 'wire' }
  | ({ kind: 'diode' } & Junction)
  | ({ kind: 'led'; color: keyof typeof LED_VF } & Junction)
  | ({ kind: 'zener'; breakdown: number } & Junction)
  | { kind: 'capacitor'; farads: number; initial?: number }
  | { kind: 'npn' | 'pnp'; base: string; beta?: number }
  | { kind: 'opamp'; plus: string; minus: string; low: number; high: number;
      mode: 'linear' | 'comparator'; gain?: number }
);
export interface Netlist {
  ground: string;
  nodes: readonly string[];
  elements: readonly CircuitElement[];
}
export interface CircuitOptions {
  dt?: number;
  previous?: Readonly<Record<string, number>>;
  maxIterations?: number;
}
export interface CircuitResult {
  converged: boolean;
  iterations: number;
  voltages: Record<string, number>;
  currents: Record<string, number>;
  baseCurrents: Record<string, number>;
  power: Record<string, number>;
}

export function positive(value: number) {
  if (!(value > 0 && Number.isFinite(value))) throw new RangeError('Expected a positive finite value');
  return value;
}

export function potentiometer(id: string, a: string, wiper: string, b: string, ohms: number, position: number): CircuitElement[] {
  positive(ohms);
  if (!(position >= 0 && position <= 1)) throw new RangeError('Invalid position');
  const segment = (id: string, a: string, b: string, fraction: number): CircuitElement =>
    fraction ? { id, a, b, kind: 'resistor', ohms: ohms * fraction } : { id, a, b, kind: 'wire' };
  return [segment(id + '-a', a, wiper, 1 - position), segment(id + '-b', wiper, b, position)];
}

export function ldrResistance(lux: number, at10Lux = 10000, gamma = 0.7) {
  return positive(at10Lux) * (10 / positive(lux)) ** positive(gamma);
}
export function ntcResistance(celsius: number, at25 = 10000, beta = 3950) {
  return positive(at25) * Math.exp(positive(beta) * (1 / positive(celsius + 273.15) - 1 / 298.15));
}
