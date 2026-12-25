import { ledModel } from '../../led-polarity/model/circuit';

export const limits = ['r220', 'r100', 'r47', 'wire'];
export function createBurnModel() {
  // Two observations of a fresh sample. Only a direct link triggers simulated failure.
  return ledModel({ ohms: 'r220', after: false },
    p => limits.includes(p.ohms) && typeof p.after === 'boolean',
    p => ({ volts: 3, color: 'red', series: 11,
      ohms: p.ohms === 'wire' ? 0 : Number(p.ohms.slice(1)),
      failed: p.after && p.ohms === 'wire' }));
}
