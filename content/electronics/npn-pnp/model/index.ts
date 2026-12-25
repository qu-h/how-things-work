import { switchSession, type Input } from './session';

interface Settings extends Input { kind: 'npn' | 'pnp' }

export function createPolarityModel() {
  return switchSession<Settings>({ power: true, pressed: false, kind: 'npn' },
    p => p.kind === 'npn' || p.kind === 'pnp', ({ power, pressed, kind }) => {
      const high = kind === 'pnp';
      const emitter = high ? 'v' : '0';
      const drive = high ? '0' : 'v';
      const a = high ? 'out' : 'mid';
      const b = high ? 'mid' : 'out';
      return { ground: '0', nodes: ['v', 'mid', 'base', 'out'], elements: [
        { id: 'cell', kind: 'voltage', a: 'v', b: '0', volts: power ? 3 : 0 },
        { id: 'bias', kind: 'resistor', a: pressed ? drive : emitter, b: 'base', ohms: 10000 },
        { id: 'q1', kind, a: 'out', b: emitter, base: 'base' },
        { id: 'limit', kind: 'resistor', a: high ? 'mid' : 'v', b: high ? '0' : 'mid', ohms: 220 },
        { id: 'led', kind: 'led', color: 'red', a, b },
        // Keep the collector referenced even when both junctions are off.
        { id: 'leak', kind: 'resistor', a, b, ohms: 1e8 },
      ] };
    });
}
