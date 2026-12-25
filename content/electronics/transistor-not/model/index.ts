import { switchSession, type Input } from '../../npn-pnp/model/session';

export function createInverterModel() {
  return switchSession<Input>({ pressed: false, power: true }, () => true, ({ power, pressed }) => ({
    ground: '0', nodes: ['v', 'base', 'out'], elements: [
      { id: 'cell', kind: 'voltage', a: 'v', b: '0', volts: power ? 3 : 0 },
      { id: 'bias', kind: 'resistor', a: pressed ? 'v' : '0', b: 'base', ohms: 10000 },
      { id: 'limit', kind: 'resistor', a: 'v', b: 'out', ohms: 220 },
      { id: 'led', kind: 'led', color: 'red', a: 'out', b: '0' },
      { id: 'q1', kind: 'npn', a: 'out', b: '0', base: 'base' },
    ],
  }));
}
