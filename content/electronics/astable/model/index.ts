import { lower, upper, timerModel, type Timing } from '../../monostable/model';

export function oscillation({ r, second, c }: Timing) {
  const charge = (r + second) * c / 1000;
  const discharge = second * c / 1000;
  const high = charge * Math.log((6 - lower) / (6 - upper));
  const low = discharge * Math.log(upper / lower);
  const period = high + low;
  return {
    high, low, span: 3 * period,
    sample(t: number) {
      const phase = t >= 3 * period ? 0 : Math.max(t, 0) % period;
      const on = phase < high;
      const voltage = on ? 6 - (6 - lower) * Math.exp(-phase / charge)
        : upper * Math.exp(-(phase - high) / discharge);
      return { on, voltage };
    },
  };
}

export const createAstableModel = () => timerModel({ r: 20, second: 20, c: 50 }, oscillation);
