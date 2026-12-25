import type { CircuitElement } from '@htw/simulation-engine/core/circuit';
import { charging } from '../../cap-tank/model/charging';

export const equivalent = { one: 1000, series: 500, parallel: 2000 };
export type Pair = keyof typeof equivalent;
export function isPair(value: unknown): value is Pair {
  return typeof value === 'string' && Object.hasOwn(equivalent, value);
}

export function createPairModel() {
  return charging<{ pair: Pair }>({ pair: 'parallel' }, p => isPair(p.pair), ({ pair }) => {
    const series = pair === 'series';
    const elements: CircuitElement[] = [
      { kind: 'voltage', id: 'cell', a: 'supply', b: '0', volts: 5 },
      { kind: 'resistor', id: 'limit', a: 'supply', b: 'out', ohms: 1000 },
      { kind: 'capacitor', id: 'c1', a: 'out', b: series ? 'mid' : '0', farads: 0.001 },
    ];
    if (pair !== 'one') {
      elements.push({ kind: 'capacitor', id: 'c2', a: series ? 'mid' : 'out', b: '0', farads: 0.001 });
    }
    return { circuit: { elements, ground: '0', nodes: series ? ['supply','out','mid'] : ['supply','out'] } };
  }, r => r.voltage);
}
