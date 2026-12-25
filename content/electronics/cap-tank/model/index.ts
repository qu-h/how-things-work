import { charging } from './charging';
export { dt, lastStep } from './charging';

export const tanks = { small: 500, medium: 1000, large: 2000 };
export const pipes = { narrow: 2000, medium: 1000, wide: 500 };
export interface Tank { tank: keyof typeof tanks; pipe: keyof typeof pipes }
export function isTank(p: { tank: unknown; pipe: unknown }): p is Tank {
  return typeof p.tank === 'string' && Object.hasOwn(tanks, p.tank)
    && typeof p.pipe === 'string' && Object.hasOwn(pipes, p.pipe);
}
export function createTankModel() {
  return charging<Tank>({ tank: 'medium', pipe: 'medium' }, isTank, ({ tank, pipe }) => ({
    circuit: { nodes: ['supply', 'out'], ground: '0', elements: [
      { kind: 'voltage', id: 'cell', a: 'supply', b: '0', volts: 5 },
      { kind: 'resistor', id: 'limit', a: 'supply', b: 'out', ohms: pipes[pipe] },
      { kind: 'capacitor', id: 'c1', a: 'out', b: '0', farads: tanks[tank] / 1e6 },
    ] },
  }), r => r.voltage);
}
