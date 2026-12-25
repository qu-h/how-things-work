import { ntcResistance, solveCircuit } from '@htw/simulation-engine/core/circuit';
import { sensor } from '../../ldr-meter/model/sensor';

export function createThermistorModel() {
  return sensor({ temperature: 25, power: true }, ({ temperature, power }) => {
    if (!Number.isFinite(temperature) || temperature < 25 || temperature > 35 || typeof power !== 'boolean')
      throw new RangeError('Invalid temperature or supply');
    const ohms = ntcResistance(temperature);
    const result = solveCircuit({ ground: '0', nodes: ['rail', 'tap'], elements: [
      { id: 'cell', kind: 'voltage', a: 'rail', b: '0', volts: power ? 3 : 0 },
      { id: 'ntc', kind: 'resistor', a: 'rail', b: 'tap', ohms },
      { id: 'fixed', kind: 'resistor', a: 'tap', b: '0', ohms: 10000 },
    ] });
    if (!result.converged) throw new Error('Divider failed to converge');
    return { ohms, volts: result.voltages.tap! };
  });
}
