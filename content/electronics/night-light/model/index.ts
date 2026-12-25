import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import { photoOhms, sensor } from '../../ldr-meter/model/sensor';

export function createNightLightModel() {
  return sensor({ light: 80, power: true }, ({ light, power }) => {
    if (typeof power !== 'boolean') throw new RangeError('Invalid supply');
    const ohms = photoOhms(light);
    const result = solveCircuit({ ground: '0', nodes: ['rail', 'base', 'collector', 'anode'], elements: [
      { id: 'cell', kind: 'voltage', a: 'rail', b: '0', volts: power ? 3 : 0 },
      { id: 'top', kind: 'resistor', a: 'rail', b: 'base', ohms: 100000 },
      { id: 'ldr', kind: 'resistor', a: 'base', b: '0', ohms },
      { id: 'limit', kind: 'resistor', a: 'rail', b: 'anode', ohms: 330 },
      { id: 'led', kind: 'led', color: 'red', a: 'anode', b: 'collector' },
      // Keep the collector referenced even at zero LED bias.
      { id: 'leak', kind: 'resistor', a: 'anode', b: 'collector', ohms: 1e7 },
      { id: 'q', kind: 'npn', a: 'collector', b: '0', base: 'base' },
    ] });
    if (!result.converged) throw new Error('Night light failed to converge');
    const milliamps = Math.max(0, result.currents.led! * 1000);
    return { ohms, milliamps, volts: result.voltages.base!, microamps: result.baseCurrents.q! * 1e6,
      glow: Math.min(1, milliamps / 2.3) };
  });
}
