import { contact, readLed, switchModel } from './switches';

export function createAndOrModel() {
  return switchModel(({ s1, s2, power }) => ({
    series: readLed(power, ['mid'], [
      contact('s1', 'source', 'mid', s1),
      contact('s2', 'mid', 'out', s2),
    ]),
    parallel: readLed(power, [], [
      contact('s1', 'source', 'out', s1),
      contact('s2', 'source', 'out', s2),
    ]),
  }));
}
