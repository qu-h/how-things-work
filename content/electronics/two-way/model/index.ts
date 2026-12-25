import { contact, readLed, switchModel } from '../../and-or/model/switches';

export function createTwoWayModel() {
  return switchModel(({ s1, s2, power }) => ({
    lamp: readLed(power, ['upper', 'lower'], [
      contact('s1-upper', 'source', 'upper', !s1),
      contact('s1-lower', 'source', 'lower', s1),
      contact('s2-upper', 'upper', 'out', !s2),
      contact('s2-lower', 'lower', 'out', s2),
    ]),
  }));
}
