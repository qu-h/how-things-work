import { solveCircuit } from '@htw/simulation-engine/core/circuit';
import { photoOhms, sensor } from './sensor';

export function createLdrMeterModel() {
  return sensor({ light: 60 }, ({ light }) => {
    const result = solveCircuit({ ground: '0', nodes: ['probe'], elements: [
      { id: 'meter', kind: 'voltage', a: 'probe', b: '0', volts: 1 },
      { id: 'ldr', kind: 'resistor', a: 'probe', b: '0', ohms: photoOhms(light) },
    ] });
    if (!result.converged) throw new Error('Meter failed to converge');
    const current = result.currents.ldr!;
    return { current, ohms: result.voltages.probe! / current };
  });
}
