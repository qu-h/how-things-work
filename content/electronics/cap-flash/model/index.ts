import { charging } from '../../cap-tank/model/charging';

export const sizes = { small: 2200, large: 4700 };
interface Flash { size: keyof typeof sizes }
export function createFlashModel() {
  return charging<Flash>({ size: 'large' }, p => p.size === 'small' || p.size === 'large', ({ size }) => ({
    circuit: { nodes: ['supply', 'anode', 'out'], ground: '0', elements: [
      { kind: 'voltage', id: 'cell', a: 'supply', b: '0', volts: 3 },
      { kind: 'resistor', id: 'limit', a: 'supply', b: 'anode', ohms: 100 },
      { kind: 'led', id: 'red', color: 'red', a: 'anode', b: 'out' },
      { kind: 'capacitor', id: 'c1', a: 'out', b: '0', farads: sizes[size] / 1e6 },
    ] },
  }), r => r.current);
}
