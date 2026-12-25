import type { CircuitElement } from '@htw/simulation-engine/core/circuit';
import { switchSession, type Input } from '../../npn-pnp/model/session';

interface Settings extends Input { pair: 'one' | 'two' }

export function createDarlingtonModel() {
  return switchSession<Settings>({ power: true, pressed: false, pair: 'one' },
    p => p.pair === 'one' || p.pair === 'two', ({ power, pressed, pair }) => {
      const two = pair === 'two';
      const elements: CircuitElement[] = [
        { id: 'cell', kind: 'voltage', a: 'v', b: '0', volts: power ? 4.5 : 0 },
        { id: 'pad', kind: 'resistor', a: pressed ? 'v' : '0', b: 'base', ohms: 1e7 },
        { id: 'limit', kind: 'resistor', a: 'v', b: 'mid', ohms: 100 },
        { id: 'led', kind: 'led', color: 'red', a: 'mid', b: 'out' },
        { id: 'leak', kind: 'resistor', a: 'mid', b: 'out', ohms: 1e8 },
        { id: 'q1', kind: 'npn', a: 'out', b: two ? 'link' : '0', base: 'base', beta: 200 },
      ];
      if (two) elements.push(
        { id: 'q2', kind: 'npn', a: 'out', b: '0', base: 'link', beta: 200 },
        { id: 'bleed', kind: 'resistor', a: 'link', b: '0', ohms: 1e7 },
      );
      return { ground: '0', nodes: two ? ['v','base','mid','out','link'] : ['v','base','mid','out'], elements };
    });
}
