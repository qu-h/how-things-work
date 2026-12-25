import { ledModel } from './circuit';
export type { Reading } from './circuit';

export function createPolarityModel() {
  return ledModel<{ flip: string }>({ flip: 'forward' },
    p => p.flip === 'forward' || p.flip === 'reverse',
    p => ({ volts: 3, ohms: 220, color: 'red', reverse: p.flip === 'reverse' }));
}
