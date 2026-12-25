import { LED_VF } from '@htw/simulation-engine/core/circuit';
import { ledModel } from '../../led-polarity/model/circuit';

export const colours = Object.keys(LED_VF) as (keyof typeof LED_VF)[];
export function createColoursModel() {
  return ledModel<{ color: keyof typeof LED_VF; cells: string }>({ color: 'red', cells: 'two' },
    p => colours.includes(p.color) && (p.cells === 'two' || p.cells === 'three'),
    p => ({ volts: p.cells === 'two' ? 3 : 4.5, ohms: 100, color: p.color }));
}
